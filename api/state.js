import { portalPreferences } from '../lib/portal-preferences.js';
import { financeBankAccount } from '../lib/finance-bank-account.js';
import { personnel } from '../lib/personnel.js';
import { members } from '../lib/members.js';
import { organizationExport } from '../lib/organization-export.js';
import { applyStateChanges } from '../lib/concurrent-state.js';
import { neon } from '../lib/db.js';
import { profileFor, publicUser, requireUser, sessionUser } from '../lib/auth.js';
import { syncOrganizationTimes } from '../lib/organization-sync.js';
import { handleTimeChange } from '../lib/time-change.js';
import { deleteIssue } from '../lib/issue-delete.js';
import { createIssue } from '../lib/issue-create.js';
import { maintenanceDocuments } from '../lib/maintenance-documents.js';
import { eventUsage } from '../lib/event-usage.js';
import { runSheet } from '../lib/run-sheet.js';
import { financePilot } from '../lib/finance-pilot.js';
import { eventDuties } from '../lib/event-duties.js';

const defaults = {
  coordinator: {
    manageRooms: true,
    manageTasks: true,
    manageInventory: true,
    manageCalendar: true,
    manageIssues: true,
    useAI: true,
    viewMaintenance: false,
    manageMaintenance: false,
    manageUsers: false,
    viewAllTimes: false,
  },
  technician: { viewMaintenance: true, manageMaintenance: true },
};

const has = (profile, key) =>
  profile.role === 'technician'
    ? ['viewMaintenance', 'manageMaintenance', 'manageInventory'].includes(key)
    : profile.role === 'admin' || (profile.permissions?.[key] ?? defaults[profile.role]?.[key] ?? false);
const clone = (value) => structuredClone(value || {});

function visible(state, profile) {
  const output = clone(state);
  delete output.portalPreferences;
  delete output.kitchenPhotos;
  // Transport metadata without potentially megabytes of inline issue photos.
  // The original images remain stored and can be requested individually
  // through a separately authenticated media endpoint.
  output.issues = (state.issues || []).map((issue) => {
    if (typeof issue?.photo === 'string' && /^data:image\/(?:jpeg|png|webp);base64,/.test(issue.photo)) {
      const { photo, ...metadata } = issue;
      return { ...metadata, hasPhoto: true };
    }
    return issue;
  });
  // Private agreement snapshots are fetched only through their authorized event route.
  delete output.eventUsageAgreements;
  delete output.eventRunSheets;
  delete output.timeWriteReceipts;
  delete output.timeWriteVersions;
  delete output.deletedIssues;
  delete output.deletedRooms;
  delete output.roomDeleteIds;
  const userId = profile.id;
  const sharedIds = new Set(
    (state.users || [])
      .filter((user) => user.active !== false && state.timeSharing?.[user.id] === true)
      .map((user) => user.id),
  );
  output.timeEntries = (state.timeEntries || []).filter(
    (entry) => entry.userId === userId || sharedIds.has(entry.userId),
  );
  // Running timers belong only to their owner.
  if (output.timeRunning?.userId !== userId) output.timeRunning = null;
  output.myTimeSharing = state.timeSharing?.[userId] === true;
  output.myIssuePlanning = clone(state.issuePlanning?.[userId] || {});
  output.sharedTimeUsers = (state.users || [])
    .filter((user) => sharedIds.has(user.id))
    .map((user) => ({ id: user.id, name: user.name }));
  delete output.timeSharing;
  delete output.issuePlanning;
  if (profile.role === 'technician') {
    output.timeEntries = [];
    output.timeRunning = null;
    output.myTimeSharing = false;
    output.myIssuePlanning = {};
    output.sharedTimeUsers = [];
  }
  if (profile.role === 'admin') return output;
  if (!has(profile, 'manageUsers')) output.users = (state.users || []).filter((user) => user.id === userId);
  if (!has(profile, 'viewMaintenance')) delete output.maintenanceAssets;
  if (!has(profile, 'manageCalendar') && has(profile, 'viewCalendar')) {
    for (const key of ['eventRules', 'eventChecklists', 'eventDocumentSettings']) delete output[key];
  }
  if (profile.role === 'financeDeacon' && !has(profile, 'manageRooms')) {
    for (const key of ['rooms', 'outdoorAreas', 'templates', 'activity']) delete output[key];
    if (!has(profile, 'manageIssues')) delete output.issues;
    if (!has(profile, 'manageInventory'))
      for (const key of ['inventory', 'storageLocations', 'shopping', 'loans', 'materials']) delete output[key];
  }
  if (!has(profile, 'manageCalendar') && !has(profile, 'viewCalendar')) {
    for (const key of ['calendarEvents', 'eventRules', 'eventChecklists', 'eventDocumentSettings']) delete output[key];
  }
  return output;
}

const progressFields = ['status', 'lastDone', 'lastDoneBy', 'progressUpdatedAt'];

function progressTime(task) {
  const value = task?.progressUpdatedAt || task?.lastDone;
  const time = value ? new Date(value).getTime() : 0;
  return Number.isFinite(time) ? time : 0;
}

function mergeNewestTaskProgress(baseTask, currentTask, incomingTask) {
  if (!currentTask || !incomingTask) return baseTask;
  const source = progressTime(incomingTask) >= progressTime(currentTask) ? incomingTask : currentTask;
  const merged = { ...baseTask };
  for (const key of progressFields) {
    if (source[key] !== undefined) merged[key] = source[key];
  }
  return merged;
}

function mergeTaskProgress(
  currentRooms,
  incomingRooms,
  { acceptRooms = false, acceptTasks = false, technicalOnly = false } = {},
) {
  const current = new Map((currentRooms || []).map((room) => [room.id, room]));
  const incoming = new Map((incomingRooms || []).map((room) => [room.id, room]));
  const roomSource = acceptRooms ? incomingRooms || [] : currentRooms || [];
  return roomSource.map((sourceRoom) => {
    const currentRoom = current.get(sourceRoom.id);
    const incomingRoom = incoming.get(sourceRoom.id);
    if (!currentRoom || !incomingRoom) return sourceRoom;
    const taskSource = acceptTasks ? incomingRoom.tasks || [] : currentRoom.tasks || [];
    const currentTasks = new Map((currentRoom.tasks || []).map((task) => [task.id, task]));
    const incomingTasks = new Map((incomingRoom.tasks || []).map((task) => [task.id, task]));
    return {
      ...sourceRoom,
      tasks: taskSource.map((task) =>
        technicalOnly && (currentTasks.get(task.id)?.taskType !== 'technical' || currentTasks.get(task.id)?.event)
          ? task
          : mergeNewestTaskProgress(task, currentTasks.get(task.id), incomingTasks.get(task.id)),
      ),
    };
  });
}

function mergeReportedIssues(currentIssues, incomingIssues, userId) {
  const known = new Set((currentIssues || []).map((issue) => issue.id));
  const created = (incomingIssues || [])
    .filter((issue) => issue?.id && !known.has(issue.id))
    .map((issue) => ({ ...issue, createdBy: userId }));
  return [...created, ...(currentIssues || [])];
}

function mergeManagedUsers(currentUsers, incomingUsers, profile) {
  if (profile.role === 'admin') return incomingUsers || currentUsers;

  const current = currentUsers || [];
  const incoming = incomingUsers || current;
  const protectedIds = new Set(
    current
      .filter(
        (user) =>
          ['admin', 'elder', 'deacon', 'financeDeacon'].includes(user.role) ||
          user.permissions?.manageMembers === true ||
          ['staffPastoral', 'staffBuilding', 'approvePastoral', 'approveBuilding'].some(
            (key) => user.permissions?.[key],
          ) ||
          user.id === profile.id,
      )
      .map((user) => user.id),
  );
  const allowedPermissions = Object.keys(defaults.coordinator).filter(
    (key) => key !== 'manageUsers' && has(profile, key),
  );
  const limitPermissions = (permissions = {}) =>
    Object.fromEntries(
      Object.keys(defaults.coordinator).map((key) => [
        key,
        allowedPermissions.includes(key) && permissions[key] === true,
      ]),
    );

  const preserved = current.filter((user) => protectedIds.has(user.id));
  const managed = incoming
    .filter(
      (user) =>
        user?.id && !protectedIds.has(user.id) && !['admin', 'elder', 'deacon', 'financeDeacon'].includes(user.role),
    )
    .map((user) => ({ ...user, permissions: limitPermissions(user.permissions) }));

  // Delegierte Benutzerverwalter dürfen weder Administratoren noch das eigene
  // Konto verändern oder entfernen und keine höheren Rechte weitergeben.
  return [...preserved, ...managed];
}

function accepted(current, incoming, profile) {
  // Omission in a stale full-state upload is not a room deletion. Only an
  // explicit, authorized intent can remove a room; retain a tombstone so an
  // older tab cannot resurrect it afterwards.
  const deletedRooms = { ...(current.deletedRooms || {}) };
  if (has(profile, 'manageRooms') && Array.isArray(incoming.roomDeleteIds)) {
    for (const id of incoming.roomDeleteIds) {
      if (typeof id === 'string' && (current.rooms || []).some((room) => room.id === id)) deletedRooms[id] = true;
    }
  }
  const incomingRooms = Array.isArray(incoming.rooms) ? incoming.rooms : [];
  const roomIds = new Set(incomingRooms.map((room) => room.id));
  incoming = {
    ...incoming,
    deletedRooms,
    roomDeleteIds: undefined,
    rooms: [...incomingRooms, ...(current.rooms || []).filter((room) => !roomIds.has(room.id))].filter(
      (room) => !Object.hasOwn(deletedRooms, room.id),
    ),
  };
  // Deletion has its own authenticated endpoint. Stale full-state clients must
  // not remove reports that were just created on this or another device.
  if (Array.isArray(incoming.issues)) {
    const ids = new Set(incoming.issues.map((issue) => issue.id));
    incoming = {
      ...incoming,
      issues: [...incoming.issues, ...(current.issues || []).filter((issue) => !ids.has(issue.id))],
    };
  }
  incoming = {
    ...incoming,
    deletedIssues: current.deletedIssues || {},
    issues: (incoming.issues || current.issues || []).filter(
      (issue) => !Object.hasOwn(current.deletedIssues || {}, issue.id),
    ),
  };
  // A tab from before task separation must not reintroduce event templates into room tasks.
  const currentKitchen = current.eventDocumentSettings?.kitchen;
  if (
    currentKitchen?.taskLayoutVersion &&
    (incoming.eventDocumentSettings?.kitchen?.taskLayoutVersion || 0) < currentKitchen.taskLayoutVersion
  ) {
    incoming = clone(incoming);
    incoming.eventDocumentSettings = { ...incoming.eventDocumentSettings, kitchen: currentKitchen };
    const room = current.rooms?.find((r) => r.id === currentKitchen.roomId);
    if (room) incoming.rooms = [...(incoming.rooms || []).filter((r) => r.id !== room.id), clone(room)];
  }
  // Older open tabs must not remove the newly installed kitchen data.
  if (current.eventDocumentSettings?.kitchen && !incoming.eventDocumentSettings?.kitchen) {
    incoming = clone(incoming);
    incoming.eventDocumentSettings = {
      ...incoming.eventDocumentSettings,
      kitchen: current.eventDocumentSettings.kitchen,
    };
    for (const key of ['rooms', 'maintenanceAssets', 'inventory', 'storageLocations']) {
      const items = incoming[key] || [];
      const ids = new Set(items.map((x) => x.id));
      incoming[key] = [
        ...items,
        ...(current[key] || []).filter(
          (x) => !ids.has(x.id) && (x.kitchenArea || /^(kitchen-|ecg-kitchen)/.test(x.id)),
        ),
      ];
    }
    const roomId = current.eventDocumentSettings.kitchen.roomId;
    const oldRoom = current.rooms?.find((x) => x.id === roomId);
    const newRoom = incoming.rooms?.find((x) => x.id === roomId);
    if (oldRoom && newRoom) {
      newRoom.kitchenArea = true;
      const ids = new Set((newRoom.tasks || []).map((x) => x.id));
      newRoom.tasks = [...(newRoom.tasks || []), ...oldRoom.tasks.filter((x) => x.kitchenTask && !ids.has(x.id))];
    }
  }
  if (
    current.eventDocumentSettings?.kitchen?.updatedAt &&
    new Date(current.eventDocumentSettings.kitchen.updatedAt) >
      new Date(incoming.eventDocumentSettings?.kitchen?.updatedAt || 0)
  ) {
    incoming = {
      ...incoming,
      eventDocumentSettings: { ...incoming.eventDocumentSettings, kitchen: current.eventDocumentSettings.kitchen },
    };
  }
  // Keep newer event checklists (including kitchen assignments) across stale tabs.
  if (incoming.eventChecklists && current.eventChecklists) {
    const currentMap = new Map(current.eventChecklists.map((x) => [x.id, x]));
    incoming = {
      ...incoming,
      eventChecklists: incoming.eventChecklists.map((x) => {
        const old = currentMap.get(x.id);
        return old && new Date(old.updatedAt) > new Date(x.updatedAt || 0) ? old : x;
      }),
    };
    const ids = new Set(incoming.eventChecklists.map((x) => x.id));
    incoming.eventChecklists.push(...current.eventChecklists.filter((x) => !ids.has(x.id)));
  }
  if (!incoming.eventChecklists) incoming = { ...incoming, eventChecklists: current.eventChecklists || [] };
  // A shared entry is read-only. Preserve other owners' entries even for stale/admin payloads.
  const userId = profile.id;
  const foreignIds = new Set(
    (current.timeEntries || []).filter((entry) => entry.userId !== userId).map((entry) => entry.id),
  );
  let timeEntries = [
    ...(current.timeEntries || []).filter((entry) => entry.userId !== userId),
    ...(incoming.timeEntries || current.timeEntries || []).filter(
      (entry) => entry.userId === userId && !foreignIds.has(entry.id),
    ),
  ];
  // Preserve entries added on another device after this client last saw them.
  const seen = new Set(Array.isArray(incoming.timeEntryIdsSeen) ? incoming.timeEntryIdsSeen : []);
  const submitted = new Set(timeEntries.map((entry) => entry.id));
  timeEntries.push(
    ...(current.timeEntries || []).filter(
      (entry) => entry.userId === userId && !submitted.has(entry.id) && !seen.has(entry.id),
    ),
  );
  // Legacy full-state clients cannot overwrite or resurrect individually managed entries.
  const managed = current.timeWriteVersions || {};
  timeEntries =
    incoming.timeEntriesReadOnly === true
      ? current.timeEntries || []
      : [...timeEntries.filter((e) => !managed[e.id]), ...(current.timeEntries || []).filter((e) => managed[e.id])];
  const timeRunning =
    incoming.timeRunning?.userId === userId
      ? incoming.timeRunning
      : current.timeRunning?.userId === userId
        ? null
        : current.timeRunning;
  if (profile.role === 'admin') {
    return {
      ...incoming,
      timeEntryIdsSeen: undefined,
      timeEntriesReadOnly: undefined,
      timeWriteVersions: current.timeWriteVersions || {},
      timeWriteReceipts: current.timeWriteReceipts || {},
      timeEntries,
      timeRunning,
      timeSharing: current.timeSharing || {},
      issuePlanning: current.issuePlanning || {},
      myTimeSharing: undefined,
      sharedTimeUsers: undefined,
      kitchenPhotos: current.kitchenPhotos,
      eventUsageAgreements: current.eventUsageAgreements || [],
      eventRunSheets: current.eventRunSheets || [],
      rooms: mergeTaskProgress(current.rooms, incoming.rooms, { acceptRooms: true, acceptTasks: true }),
      outdoorAreas: mergeTaskProgress(current.outdoorAreas, incoming.outdoorAreas, {
        acceptRooms: true,
        acceptTasks: true,
      }),
    };
  }
  const output = clone(current);
  output.deletedRooms = deletedRooms;
  output.issuePlanning = current.issuePlanning || {};
  output.timeEntries = profile.role === 'technician' ? current.timeEntries : timeEntries;
  output.timeRunning = profile.role === 'technician' ? current.timeRunning : timeRunning;

  output.eventTaskDone =
    profile.role === 'technician'
      ? current.eventTaskDone
      : { ...(current.eventTaskDone || {}), ...(incoming.eventTaskDone || {}) };
  output.issues = has(profile, 'manageIssues')
    ? incoming.issues || current.issues
    : mergeReportedIssues(current.issues, incoming.issues, userId);

  if (has(profile, 'manageUsers')) output.users = mergeManagedUsers(current.users, incoming.users, profile);

  const acceptRooms = has(profile, 'manageRooms');
  const acceptTasks = has(profile, 'manageTasks');
  output.rooms = mergeTaskProgress(current.rooms, incoming.rooms, {
    acceptRooms,
    acceptTasks,
    technicalOnly: profile.role === 'technician',
  });
  output.outdoorAreas = mergeTaskProgress(current.outdoorAreas, incoming.outdoorAreas, {
    acceptRooms,
    acceptTasks,
    technicalOnly: profile.role === 'technician',
  });
  if (has(profile, 'manageTasks')) output.templates = incoming.templates || current.templates;

  if (has(profile, 'manageInventory')) {
    for (const key of ['inventory', 'materials', 'storageLocations', 'loans', 'shopping'])
      output[key] = incoming[key] || current[key];
  }
  if (has(profile, 'manageCalendar')) {
    for (const key of ['calendarEvents', 'eventRules', 'eventChecklists', 'eventDocumentSettings'])
      output[key] = incoming[key] || current[key];
  }
  if (has(profile, 'manageMaintenance'))
    output.maintenanceAssets = incoming.maintenanceAssets || current.maintenanceAssets;
  return output;
}

export default async function handler(req, res) {
  if (req.query?.bankAccount === '1') return financeBankAccount(req, res);
  if (!process.env.DATABASE_URL) return res.status(500).json({ error: 'DATABASE_URL fehlt' });
  return stateWithSql(req, res, neon(process.env.DATABASE_URL));
}

async function stateWithSql(req, res, sql) {
  if (req.query?.portalPreferences === '1') return portalPreferences(req, res, sql);
  if (req.method === 'GET' && req.query?.issuePhoto != null) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const issueId = String(req.query.issuePhoto || '');
    if (!/^[-_a-zA-Z0-9]{1,160}$/.test(issueId)) return res.status(400).json({ error: 'Ungültiger Mangel.' });
    const auth = await requireUser(req, res, sql, { profileOnly: true });
    if (!auth) return;
    if (
      auth.profile.role === 'financeDeacon' &&
      !has(auth.profile, 'manageRooms') &&
      !has(auth.profile, 'manageIssues')
    )
      return res.status(403).json({ error: 'Keine Berechtigung für Mängelfotos.' });
    const media = await sql`SELECT image_data_url AS photo FROM ecg_issue_media WHERE issue_id=${issueId}`;
    const rows = media.length
      ? media
      : await sql`SELECT item->>'photo' AS photo FROM app_state a
      CROSS JOIN LATERAL jsonb_array_elements(COALESCE(a.data->'issues','[]'::jsonb)) item
      WHERE a.id='main' AND item->>'id'=${issueId} LIMIT 1`;
    const photo = rows[0]?.photo;
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(photo || '');
    if (!match) return res.status(404).json({ error: 'Mängelfoto nicht gefunden.' });
    const mime = match[1] === 'png' ? 'image/png' : match[1] === 'webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    return res.status(200).send(Buffer.from(match[2], 'base64'));
  }
  if (req.method === 'GET' && req.query?.kitchenPhoto) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const auth = await requireUser(req, res, sql, { profileOnly: true });
    if (!auth) return;
    const name = String(req.query.kitchenPhoto);
    const media = await sql`SELECT jpeg_base64 AS photo FROM ecg_kitchen_media WHERE photo_key=${name}`;
    const [row] = media.length
      ? media
      : await sql`SELECT data->'kitchenPhotos'->>${name}::text AS photo
      FROM app_state WHERE id='main' AND jsonb_typeof(data->'kitchenPhotos'->${name}::text)='string'`;
    if (!row?.photo || !/^[a-zA-Z0-9+/=]+$/.test(row.photo)) return res.status(404).end();
    res.setHeader('Content-Type', 'image/jpeg');
    return res.status(200).send(Buffer.from(row.photo, 'base64'));
  }
  if (req.method === 'GET' && req.query?.organizationExport === '1') {
    res.setHeader('Cache-Control', 'private, no-store');
    // Authenticate before reading private application state.
    const gate = organizationExport({}, req.headers.authorization);
    if (gate.status === 401) return res.status(401).json(gate.body);
    try {
      const rows =
        await sql`SELECT jsonb_build_object('users',COALESCE(data->'users','[]'::jsonb),'timeEntries',COALESCE(data->'timeEntries','[]'::jsonb)) AS data FROM app_state WHERE id='main' LIMIT 1`;
      const result = organizationExport(rows[0]?.data || {}, req.headers.authorization);
      return res.status(result.status).json(result.body);
    } catch {
      return res.status(500).json({ error: 'ECG-Zeiten konnten nicht gelesen werden.' });
    }
  }
  if (req.method === 'GET' && req.query?.section === 'outdoor') {
    res.setHeader('Cache-Control', 'private, no-store');
    const user = await sessionUser(req, sql);
    if (!user) return res.status(401).json({ error: 'Anmeldung erforderlich' });
    const [row] =
      await sql`SELECT data->'users' AS users, data->'outdoorAreas' AS areas FROM app_state WHERE id='main'`;
    const profile = profileFor({ users: row?.users }, user);
    if (
      !profile ||
      profile.active === false ||
      profile.role === 'member' ||
      user.must_change_password ||
      (!['admin', 'elder', 'deacon', 'coordinator', 'technician', 'cleaner', 'backup', 'volunteer'].includes(
        profile.role,
      ) &&
        profile.permissions?.manageRooms !== true)
    )
      return res.status(403).json({ error: 'Kein Zugriff auf Außenanlagen' });
    if (req.headers['x-ecg-user-id'] !== profile.id) return res.status(409).json({ error: 'Konto gewechselt' });
    const areas = (row.areas || []).map((a) => ({
      id: a.id,
      name: a.name,
      type: a.type,
      tasks: (a.tasks || []).map((t) => ({ title: t.title, done: t.status === 'done' })),
    }));
    return res.status(200).json({ areas });
  }
  if (req.query?.duties === '1') return eventDuties(req, res, sql, has);
  if (['eigene', 'team', 'freigaben', 'stamm'].includes(req.query?.personnel)) return personnel(req, res, sql);
  if (['self', 'list'].includes(req.query?.members)) return members(req, res, sql);
  // Replacement may leave the JSON marker unchanged. Compare the revision
  // as well as data so a concurrent media-only update cannot be overwritten.
  const replacing =
    req.method === 'PUT' &&
    Array.isArray(req.body?.changes?.issues?.after) &&
    req.body.changes.issues.after.some((item) => item?.photo);
  const auth = await requireUser(req, res, sql, { withRevision: replacing });
  const revision = auth?.revision ?? null;
  if (!auth) return;

  try {
    if (req.query?.eventUsage === '1') return await eventUsage(req, res, sql, auth, has);
    if (req.query?.runSheet === '1') return await runSheet(req, res, sql, auth, has);
    if (req.query?.financePilot === '1') return await financePilot(req, res, sql, auth);
    if (req.query?.maintenanceDocuments === '1') return await maintenanceDocuments(req, res, sql, auth, has);
    res.setHeader('Cache-Control', 'private, no-store');
    if (req.method === 'GET') {
      if (req.query?.section === 'administration' && !has(auth.profile, 'manageUsers'))
        return res.status(403).json({ error: 'Kein Zugriff auf die Verwaltung' });
      const state = visible(auth.state, auth.profile);
      if (req.query?.entry === '1') return res.status(200).json({ user: publicUser(auth.user, auth.profile), state });
      return res.status(200).json(state);
    }
    if (req.method === 'PATCH') {
      if (
        ['deacon', 'financeDeacon'].includes(auth.profile.role) &&
        (req.body?.createIssue || req.body?.deleteIssueId) &&
        !has(auth.profile, 'manageIssues')
      )
        return res.status(403).json({ error: 'Mängel sind nur lesbar.' });
      if (req.body?.createIssue && Object.keys(req.body).length === 1)
        return await createIssue(sql, auth, req.body.createIssue, res);
      if (typeof req.body?.deleteIssueId === 'string' && Object.keys(req.body).length === 1)
        return await deleteIssue(sql, auth, req.body.deleteIssueId, res);
      if (req.body?.timeChange && Object.keys(req.body).length === 1)
        return handleTimeChange(sql, auth, req.body.timeChange, res, syncOrganizationTimes);
      if (auth.profile.role === 'technician')
        return res.status(403).json({ error: 'Persönliche Planung ist für die Technikrolle nicht freigeschaltet.' });
      if (typeof req.body?.shareTimes === 'boolean' && Object.keys(req.body).every((key) => key === 'shareTimes')) {
        const preference = JSON.stringify({ [auth.profile.id]: req.body.shareTimes });
        await sql`UPDATE app_state SET data=jsonb_set(data,'{timeSharing}',COALESCE(data->'timeSharing','{}'::jsonb) || ${preference}::jsonb),revision=revision+1,updated_at=now() WHERE id='main'`;
        return res.status(200).json({ ok: true, shareTimes: req.body.shareTimes });
      }
      if (req.body?.issuePlan && Object.keys(req.body).every((key) => key === 'issuePlan')) {
        const raw = req.body.issuePlan;
        const issueId = String(raw.issueId || '');
        const issue = (auth.state.issues || []).find((item) => item.id === issueId);
        if (!issue) return res.status(404).json({ error: 'Hinweis nicht gefunden.' });
        const estimatedMinutes =
          raw.estimatedMinutes === null || raw.estimatedMinutes === '' ? null : Number(raw.estimatedMinutes);
        if (
          estimatedMinutes !== null &&
          (!Number.isInteger(estimatedMinutes) || estimatedMinutes < 5 || estimatedMinutes > 1440)
        ) {
          return res.status(400).json({ error: 'Zeitaufwand muss zwischen 5 und 1440 Minuten liegen.' });
        }
        const planningPriority = ['normal', 'diese_woche', 'dringend'].includes(raw.planningPriority)
          ? raw.planningPriority
          : 'normal';
        const plan = {
          estimatedMinutes,
          planningPriority,
          note: String(raw.note || '').slice(0, 1000),
          blocked: raw.blocked === true,
          updatedAt: new Date().toISOString(),
        };
        const userId = auth.profile.id;
        const saved =
          await sql`UPDATE app_state SET data=jsonb_set(data,'{issuePlanning}',COALESCE(data->'issuePlanning','{}'::jsonb) ||
        jsonb_build_object(${userId}::text,COALESCE(data->'issuePlanning'->${userId}::text,'{}'::jsonb) ||
        jsonb_build_object(${issueId}::text,${JSON.stringify(plan)}::jsonb))),revision=revision+1,updated_at=now() WHERE id='main' AND
        data->'issues' @> jsonb_build_array(jsonb_build_object('id',${issueId}::text)) RETURNING id`;
        if (!saved.length) return res.status(404).json({ error: 'Mangel wurde inzwischen gelöscht.' });

        const url = process.env.ORGANIZATION_API_URL;
        const token = process.env.ORGANIZATION_SYNC_TOKEN;
        const ownerEmail = (process.env.ORGANIZATION_SYNC_USER_EMAIL || '').trim().toLowerCase();
        if (url && token && ownerEmail) {
          const room = (auth.state.rooms || []).find((item) => item.id === issue.roomId);
          const outdoor = (auth.state.outdoorAreas || []).find((item) => item.id === issue.outdoorId);
          const asset = (auth.state.inventory || []).find((item) => item.id === issue.assetId);
          const location = room
            ? `${room.floor || ''} – ${room.name || ''}`.replace(/^ – | – $/g, '')
            : outdoor?.name || (asset ? `Inventar – ${asset.name}` : 'Allgemein');
          const response = await fetch(`${url.replace(/\/$/, '')}/api/organization/ecg-planning-sync`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
            body: JSON.stringify({
              ownerEmail,
              plan: {
                issueId,
                title: issue.text || 'ECG Hinweis',
                location,
                issuePriority: issue.priority || 'normal',
                issueStatus: issue.status || 'open',
                ...plan,
              },
            }),
          }).catch((error) => {
            console.error('organization planning sync error', error?.message || error);
            return null;
          });
          if (response && !response.ok) console.error('organization planning sync rejected', response.status);
        }
        return res.status(200).json({ ok: true, issueId, plan });
      }
      return res.status(400).json({ error: 'Ungültige persönliche Einstellung.' });
    }
    if (req.method === 'PUT') {
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({ error: 'Ungültige Daten' });
      }
      if (
        req.body.protocol !== 1 ||
        !req.body.changes ||
        typeof req.body.changes !== 'object' ||
        Array.isArray(req.body.changes)
      ) {
        return res.status(428).json({ error: 'Bitte die App neu laden, bevor du speicherst.' });
      }
      if (['deacon', 'financeDeacon'].includes(auth.profile.role)) {
        const editRights = {
          rooms: 'manageRooms',
          outdoorAreas: 'manageRooms',
          templates: 'manageTasks',
          eventTaskDone: 'manageTasks',
          issues: 'manageIssues',
          users: 'manageUsers',
          maintenanceAssets: 'manageMaintenance',
          calendarEvents: 'manageCalendar',
          eventRules: 'manageCalendar',
          eventChecklists: 'manageCalendar',
          eventDocumentSettings: 'manageCalendar',
          inventory: 'manageInventory',
          materials: 'manageInventory',
          storageLocations: 'manageInventory',
          loans: 'manageInventory',
          shopping: 'manageInventory',
        };
        if (
          Object.keys(req.body.changes).some(
            (key) => !Object.hasOwn(editRights, key) || !has(auth.profile, editRights[key]),
          )
        )
          return res.status(403).json({ error: 'Für diese Änderung fehlt das Schreibrecht.' });
      }
      let incoming;
      try {
        incoming = applyStateChanges(visible(auth.state, auth.profile), req.body.changes);
      } catch (error) {
        return res.status(409).json({ error: error.message, conflict: true });
      }
      incoming.timeEntriesReadOnly = true;
      const next = accepted(auth.state, incoming, auth.profile);
      next.deletedIssues = auth.state.deletedIssues || {};
      next.issues = structuredClone(next.issues || []).filter((issue) => !Object.hasOwn(next.deletedIssues, issue.id));
      // Missing bytes (including photo:null from the edit form) mean retain.
      const originals = new Map((auth.state.issues || []).map((issue) => [issue.id, issue]));
      const uploads = [];
      const seen = new Set();
      for (const issue of next.issues) {
        if (!/^[-_a-zA-Z0-9]{1,160}$/.test(issue.id) || typeof issue.id !== 'string' || seen.has(issue.id))
          return res.status(400).json({ error: 'Ungültige Mangelkennung.' });
        seen.add(issue.id);
        const previous = originals.get(issue.id);
        if (issue.photo) {
          if (
            typeof issue.photo !== 'string' ||
            issue.photo.length > 2800000 ||
            !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(issue.photo)
          )
            return res.status(400).json({ error: 'Ungültiges Foto.' });
          if (issue.photo === previous?.photo) delete issue.hasPhoto;
          else {
            uploads.push({ id: issue.id, photo: issue.photo });
            delete issue.photo;
            issue.hasPhoto = true;
          }
        } else if (previous?.photo) {
          issue.photo = previous.photo;
          delete issue.hasPhoto;
        } else if (previous?.hasPhoto) {
          delete issue.photo;
          issue.hasPhoto = true;
        } else delete issue.hasPhoto;
      }

      next.portalPreferences = auth.state.portalPreferences || {};
      next.issuePlanning = auth.state.issuePlanning || {};
      const payload = JSON.stringify(next);
      const previousTimes = JSON.stringify(auth.state.timeEntries || []);
      const previousIssues = JSON.stringify(auth.state.issues || []);
      const previousRooms = JSON.stringify(auth.state.rooms || []);
      const previousChecklists = JSON.stringify(auth.state.eventChecklists || []);
      const rows = await sql`WITH saved AS (UPDATE app_state SET
        data=jsonb_set(jsonb_set(${payload}::jsonb,'{timeSharing}',COALESCE(data->'timeSharing','{}'::jsonb)),'{eventUsageAgreements}',
        COALESCE(data->'eventUsageAgreements','[]'::jsonb)),revision=revision+1,updated_at=now() WHERE id='main' AND
        data=${JSON.stringify(auth.state)}::jsonb AND COALESCE(data->'timeEntries','[]'::jsonb)=${previousTimes}::jsonb AND
        COALESCE(data->'issues','[]'::jsonb)=${previousIssues}::jsonb AND COALESCE(data->'rooms','[]'::jsonb)=${previousRooms}::jsonb AND
        COALESCE(data->'eventChecklists','[]'::jsonb)=${previousChecklists}::jsonb AND (${revision}::bigint IS NULL OR revision=${revision}) RETURNING revision,updated_at),
        media AS (INSERT INTO ecg_issue_media(issue_id,image_data_url)
          SELECT u.id,u.photo FROM saved CROSS JOIN jsonb_to_recordset(${JSON.stringify(uploads)}::jsonb) AS u(id text,photo text)
          ON CONFLICT(issue_id) DO UPDATE SET image_data_url=EXCLUDED.image_data_url,created_at=now())
        SELECT revision,updated_at FROM saved`;
      if (!rows.length)
        return res
          .status(409)
          .json({ conflict: uploads.length > 0, error: 'Daten wurden gleichzeitig geändert. Bitte erneut speichern.' });
      const sync = await syncOrganizationTimes(next);
      return res.status(200).json({ ok: true, ...rows[0], sync });
    }
    res.setHeader('Allow', 'GET, PUT, PATCH');
    return res.status(405).json({ error: 'Methode nicht erlaubt' });
  } catch (error) {
    console.error('state api error', error);
    return res.status(500).json({ error: 'Datenbankfehler' });
  }
}

export { stateWithSql };
