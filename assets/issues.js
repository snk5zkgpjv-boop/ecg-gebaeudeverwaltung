function issuePhoto(issue) {
  if (!issue.photo && !issue.hasPhoto) return '';
  const src = issue.photo || `/api/state?issuePhoto=${encodeURIComponent(issue.id)}`;
  return `<img class="photo" loading="lazy" src="${esc(src)}">`;
}

export function addIssue(rid, outdoorId = '', assetId = '') {
  pendingPhoto = null;
  issueModal(
    `<h2>Hinweis / Mangel melden</h2>
      <div class="formgrid">
      <div class="field">
      <label>Raum</label>
      <select id="isRoom">
      <option value="">Allgemein</option>${state.rooms.map((x) => `<option value="${x.id}" ${rid === x.id ? 'selected' : ''}>${esc(x.floor)} – ${esc(x.name)}</option>`).join('')}</select></div>
      <div class="field">
      <label>Außenbereich</label>
      <select id="isOutdoor">
      <option value="">–</option>${state.outdoorAreas.map((x) => `<option value="${x.id}" ${outdoorId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="field">
      <label>Inventar</label>
      <select id="isAsset">
      <option value="">–</option>${(state.inventory || []).map((x) => `<option value="${x.id}" ${assetId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="field">
      <label>Priorität</label>
      <select id="isPri">
      <option>normal</option>
      <option>hoch</option>
      <option>dringend</option></select></div>
      <div class="field wide">
      <label>Beschreibung</label>
      <textarea id="isText" rows="4"></textarea></div>
      <div class="field wide">
      <label>Foto</label>
      <button class="btn" data-issue-action="captureIssuePhoto">Foto aufnehmen/auswählen</button>
      <div id="photoPreview"></div></div></div>
      <div class="row" style="margin-top:14px">
      <button class="btn primary" data-issue-action="saveIssue">Melden</button>
      <button class="btn" data-issue-action="cancel">Abbrechen</button></div>`,
  );
}
let pendingPhoto = null;
export const captureIssuePhoto = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.setAttribute('capture', 'environment');
  const preview = $('#photoPreview');
  input.addEventListener(
    'change',
    (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const img = new Image();
      const url = URL.createObjectURL(f);
      img.onload = () => {
        try {
          if (!preview?.isConnected) return;
          const max = 1600,
            scale = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * scale));
          c.height = Math.max(1, Math.round(img.height * scale));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          pendingPhoto = c.toDataURL('image/jpeg', 0.78);
          preview.innerHTML = `<img class="photo" src="${pendingPhoto}">`;
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        alert('Das Foto konnte nicht verarbeitet werden. Bitte ein anderes Foto auswählen.');
      };
      img.src = url;
    },
    { once: true },
  );
  input.click();
};
export const saveIssue = async () => {
  const field = $('#isText');
  if (!field || field.dataset.saving === '1') return;
  const owner = state.currentUserId;
  const issue = {
    id: field.dataset.issueId || (field.dataset.issueId = uid('issue')),
    roomId: $('#isRoom')?.value || '',
    outdoorId: $('#isOutdoor')?.value || '',
    assetId: $('#isAsset')?.value || '',
    priority: $('#isPri')?.value || 'normal',
    text: field.value.trim(),
    photo: pendingPhoto,
  };
  if (!issue.text) {
    alert('Bitte eine kurze Beschreibung eingeben.');
    return;
  }
  if (!authSession) {
    alert('Bitte zuerst anmelden. Die Angaben bleiben im Dialog erhalten.');
    return;
  }
  field.dataset.saving = '1';
  const button = field.closest('.modal')?.querySelector('button[data-issue-action="saveIssue"]');
  if (button) {
    button.disabled = true;
    button.textContent = 'Wird gespeichert …';
  }
  try {
    const response = await fetch('/api/state', {
      method: 'PATCH',
      headers: await authHeaders({ 'content-type': 'application/json' }),
      body: JSON.stringify({ createIssue: issue }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok || result.issue?.id !== issue.id)
      throw new Error(
        result.error ||
          (response.status === 413
            ? 'Das Foto ist zu groß. Bitte ein kleineres Foto auswählen.'
            : response.status === 401
              ? 'Die Anmeldung ist abgelaufen. Bitte erneut anmelden.'
              : 'Speichern nicht bestätigt. Bitte erneut versuchen.'),
      );
    if (state.currentUserId !== owner) return;
    issueChangeEpoch++;
    // The PATCH is already persisted. Use its metadata as the base for
    // an immediate edit without waiting for another GET.
    if (typeof cloudBase !== 'undefined' && cloudBase?.session === authSession) {
      for (const snapshot of [cloudBase.remote, cloudBase.local]) {
        snapshot.issues = [structuredClone(result.issue), ...(snapshot.issues || []).filter((x) => x.id !== issue.id)];
      }
    }
    state.issues = [result.issue, ...(state.issues || []).filter((x) => x.id !== issue.id)];
    try {
      localStorage.setItem('cleaningAppState', JSON.stringify(state));
    } catch (error) {
      console.warn('issue cache unavailable', error?.name);
    }
    if ($('#isText') === field) {
      pendingPhoto = null;
      closeModal();
    }
    state.activeTab = 'issues';
    render();
  } catch (error) {
    if (state.currentUserId === owner)
      alert(
        (error.message || 'Übertragung fehlgeschlagen.') +
          ' Beschreibung und Foto bleiben im geöffneten Dialog erhalten. Bei unklarer Übertragung unverändert erneut auf Melden tippen; die Meldung wird nicht doppelt angelegt.',
      );
  } finally {
    field.dataset.saving = '';
    if (button) {
      button.disabled = false;
      button.textContent = 'Melden';
    }
  }
};

export function issueLocation(i) {
  const r = state.rooms.find((x) => x.id === i.roomId),
    o = state.outdoorAreas.find((x) => x.id === i.outdoorId),
    a = state.inventory.find((x) => x.id === i.assetId);
  return r ? `${r.floor} – ${r.name}` : o ? o.name : a ? `Inventar – ${a.name}` : 'Allgemein';
}
export const openIssue = (id) => {
  const i = state.issues.find((x) => x.id === id);
  if (!i) return;
  const p = state.myIssuePlanning?.[id] || {};
  const estimate = p.estimatedMinutes ? formatPlanMinutes(p.estimatedMinutes) : 'Noch nicht geschätzt';
  issueModal(
    `<div class="row">
      <div>
      <h2>Mangel / Hinweis</h2>
      <div class="meta">${esc(issueLocation(i))} · gemeldet ${new Date(i.created).toLocaleString('de-DE')}${i.status === 'done' && i.completedAt ? ` · erledigt ${new Date(i.completedAt).toLocaleDateString('de-DE')}` : ''}</div></div>
      <div class="spacer"></div>
      <span class="pill ${i.priority === 'dringend' ? 'danger' : i.priority === 'hoch' ? 'warn' : ''}">${esc(i.priority)}</span></div>
      <div class="card" style="box-shadow:none;margin-top:12px"><p>${esc(i.text || 'Keine Beschreibung')}</p>${issuePhoto(i)}</div>
      <div class="card" style="box-shadow:none;margin-top:12px">
      <div class="row">
      <div><b>Meine Planung</b>
      <div class="meta">Nur für dein Benutzerkonto sichtbar</div></div>
      <div class="spacer"></div>
      <span class="pill">${esc(estimate)}</span></div>${p.note ? `<div style="margin-top:8px">${esc(p.note)}</div>` : ''}${p.blocked ? '<div class="meta" style="margin-top:6px">Noch nicht ausführbar / Voraussetzung fehlt</div>' : ''}<button class="btn tiny" style="margin-top:10px" data-issue-action="editIssuePlan" data-issue-id="${esc(i.id)}">Planung bearbeiten</button></div>
      <div class="field" style="margin-top:12px">
      <label>Status</label>
      <select id="issueQuickStatus" data-issue-action="setIssueAndStay" data-issue-id="${esc(i.id)}">
      <option value="open" ${i.status === 'open' ? 'selected' : ''}>offen</option>
      <option value="work" ${i.status === 'work' ? 'selected' : ''}>in Arbeit</option>
      <option value="done" ${i.status === 'done' ? 'selected' : ''}>erledigt</option></select></div>
      <div class="row wrap" style="margin-top:14px">
      <button class="btn primary" data-dismiss="true" data-issue-action="editIssue" data-issue-id="${esc(i.id)}">Bearbeiten</button>
      <button class="btn ${i.status === 'done' ? '' : 'soft'}" data-issue-action="markIssueDone" data-issue-id="${esc(i.id)}">${i.status === 'done' ? 'Erledigt ✓' : 'Als erledigt markieren'}</button>${issueDeleteButton(i.id, true)}<button class="btn" data-issue-action="closeModal">Schließen</button></div>`,
  );
};
export function issueDeleteButton(id, details = false) {
  return can('manageIssues')
    ? `<button class="btn tiny danger" data-issue-action="deleteIssue" data-issue-id="${esc(id)}" data-details="${details}">Löschen</button>`
    : '';
}
const deletingIssues = new Set();

export const deleteIssue = async (id, details = false) => {
  if (!can('manageIssues') || deletingIssues.has(id)) return;
  const issue = state.issues.find((i) => i.id === id);
  if (!issue) return;
  if (
    !confirm(
      `Diesen Mangel wirklich löschen?\n\n${issue.text || 'Ohne Beschreibung'}\n\nDer Eintrag wird aus der Mängelliste und der zugehörigen Planung in dieser App entfernt.`,
    )
  )
    return;
  const owner = state.currentUserId;
  deletingIssues.add(id);
  try {
    clearTimeout(syncTimer);
    await syncCloud();
    if (state.currentUserId !== owner) return;
    const response = await fetch('/api/state', {
        method: 'PATCH',
        headers: await authHeaders({ 'content-type': 'application/json' }),
        body: JSON.stringify({ deleteIssueId: id }),
      }),
      result = await response.json();
    if (!response.ok || result.ok !== true || result.deletedId !== id)
      throw Error(result.error || 'Löschen wurde nicht bestätigt. Bitte erneut versuchen.');
    if (state.currentUserId !== owner) return;
    issueChangeEpoch++;
    state.issues = state.issues.filter((i) => i.id !== id);
    if (state.myIssuePlanning) delete state.myIssuePlanning[id];
    try {
      localStorage.setItem('cleaningAppState', JSON.stringify(state));
    } catch {}
    if (details) closeModal();
    render();
  } catch (error) {
    if (state.currentUserId === owner) alert(error.message || 'Löschen fehlgeschlagen. Der Eintrag bleibt sichtbar.');
  } finally {
    deletingIssues.delete(id);
  }
};
export function formatPlanMinutes(minutes) {
  const n = Number(minutes || 0);
  if (!n) return '–';
  return n < 60 ? `${n} Min.` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')} Std.`;
}
export const editIssuePlan = (id) => {
  const i = state.issues.find((x) => x.id === id);
  if (!i) return;
  const p = state.myIssuePlanning?.[id] || {};
  issueModal(
    `<h2>Meine Planung</h2>
      <div class="meta">${esc(issueLocation(i))} · nur für dich sichtbar</div>
      <div class="formgrid" style="margin-top:14px">
      <div class="field">
      <label>Zeitaufwand</label>
      <select id="ipMinutes">
      <option value="">Noch nicht geschätzt</option>${[15, 30, 45, 60, 90, 120, 180, 240].map((n) => `<option value="${n}" ${Number(p.estimatedMinutes) === n ? 'selected' : ''}>${formatPlanMinutes(n)}</option>`).join('')}${p.estimatedMinutes && ![15, 30, 45, 60, 90, 120, 180, 240].includes(Number(p.estimatedMinutes)) ? `<option value="${p.estimatedMinutes}" selected>${formatPlanMinutes(p.estimatedMinutes)}</option>` : ''}</select></div>
      <div class="field">
      <label>Planungspriorität</label>
      <select id="ipPriority">
      <option value="normal" ${p.planningPriority === 'normal' || !p.planningPriority ? 'selected' : ''}>normal</option>
      <option value="diese_woche" ${p.planningPriority === 'diese_woche' ? 'selected' : ''}>diese Woche</option>
      <option value="dringend" ${p.planningPriority === 'dringend' ? 'selected' : ''}>dringend</option></select></div>
      <label class="field wide">
      <span><input id="ipBlocked" type="checkbox" ${p.blocked ? 'checked' : ''}> Noch nicht ausführbar / Voraussetzung fehlt</span></label>
      <div class="field wide">
      <label>Meine Notiz</label>
      <textarea id="ipNote" rows="4" maxlength="1000">${esc(p.note || '')}</textarea></div></div>
      <div class="row" style="margin-top:14px">
      <button class="btn primary" data-issue-action="saveIssuePlan" data-issue-id="${esc(id)}">Speichern</button>
      <button class="btn" data-dismiss="true" data-issue-action="openIssue" data-issue-id="${esc(id)}">Abbrechen</button></div>`,
  );
};
export const saveIssuePlan = async (id) => {
  const plan = {
    issueId: id,
    estimatedMinutes: $('#ipMinutes').value ? Number($('#ipMinutes').value) : null,
    planningPriority: $('#ipPriority').value,
    note: $('#ipNote').value.trim(),
    blocked: $('#ipBlocked').checked,
  };
  try {
    const r = await fetch('/api/state', {
      method: 'PATCH',
      headers: await authHeaders({ 'content-type': 'application/json' }),
      body: JSON.stringify({ issuePlan: plan }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Speichern fehlgeschlagen');
    state.myIssuePlanning = state.myIssuePlanning || {};
    state.myIssuePlanning[id] = j.plan;
    localStorage.setItem('cleaningAppState', JSON.stringify(state));
    closeModal();
    openIssue(id);
  } catch (e) {
    alert(e.message || 'Planung konnte nicht gespeichert werden.');
  }
};
export const editIssue = (id) => {
  const i = state.issues.find((x) => x.id === id);
  pendingPhoto = i.photo || null;
  issueModal(
    `<h2>Mangel bearbeiten</h2>
      <div class="formgrid">
      <div class="field">
      <label>Raum</label>
      <select id="eiRoom">
      <option value="">Allgemein</option>${state.rooms.map((x) => `<option value="${x.id}" ${i.roomId === x.id ? 'selected' : ''}>${esc(x.floor)} – ${esc(x.name)}</option>`).join('')}</select></div>
      <div class="field">
      <label>Außenbereich</label>
      <select id="eiOutdoor">
      <option value="">–</option>${state.outdoorAreas.map((x) => `<option value="${x.id}" ${i.outdoorId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="field">
      <label>Inventar</label>
      <select id="eiAsset">
      <option value="">–</option>${state.inventory.map((x) => `<option value="${x.id}" ${i.assetId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="field">
      <label>Priorität</label>
      <select id="eiPri">${['normal', 'hoch', 'dringend'].map((x) => `<option ${i.priority === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="field">
      <label>Status</label>
      <select id="eiStatus">
      <option value="open" ${i.status === 'open' ? 'selected' : ''}>offen</option>
      <option value="work" ${i.status === 'work' ? 'selected' : ''}>in Arbeit</option>
      <option value="done" ${i.status === 'done' ? 'selected' : ''}>erledigt</option></select></div>
      <div class="field wide">
      <label>Beschreibung</label>
      <textarea id="eiText" rows="5">${esc(i.text || '')}</textarea></div>
      <div class="field wide">
      <label>Foto</label>
      <button class="btn" data-issue-action="captureIssuePhoto">Foto ändern</button>
      <div id="photoPreview">${issuePhoto(i)}</div></div></div>
      <div class="row" style="margin-top:14px">
      <button class="btn primary" data-issue-action="saveIssueEdit" data-issue-id="${esc(i.id)}">Speichern</button>
      <button class="btn" data-dismiss="true" data-issue-action="openIssue" data-issue-id="${esc(i.id)}">Abbrechen</button></div>`,
  );
};
export function issueCompletedAt(i) {
  return i.completedAt ? new Date(i.completedAt) : null;
}
export function issueArchiveDate(i) {
  const d = issueCompletedAt(i);
  return d ? new Date(d.getTime() + 7 * 24 * 60 * 60 * 1000) : null;
}
export function isIssueArchived(i) {
  const d = issueArchiveDate(i);
  return i.status === 'done' && d && Date.now() >= d.getTime();
}
export function setIssueStatusValue(i, v) {
  if (!i) return;
  if (v === 'done') {
    if (i.status !== 'done' || !i.completedAt) i.completedAt = nowISO();
  } else {
    i.completedAt = null;
  }
  i.status = v;
}
export const saveIssueEdit = (id) => {
  const i = state.issues.find((x) => x.id === id);
  const newStatus = $('#eiStatus').value;
  Object.assign(i, {
    roomId: $('#eiRoom').value,
    outdoorId: $('#eiOutdoor').value,
    assetId: $('#eiAsset').value,
    priority: $('#eiPri').value,
    text: $('#eiText').value.trim(),
    photo: pendingPhoto,
  });
  setIssueStatusValue(i, newStatus);
  pendingPhoto = null;
  save();
  closeModal();
  openIssue(id);
};
export const setIssue = (id, v) => {
  const i = state.issues.find((x) => x.id === id);
  setIssueStatusValue(i, v);
  save();
  render();
};
export const setIssueAndStay = (id, v) => {
  const i = state.issues.find((x) => x.id === id);
  setIssueStatusValue(i, v);
  save();
  closeModal();
  openIssue(id);
};
export const markIssueDone = (id) => {
  const i = state.issues.find((x) => x.id === id);
  setIssueStatusValue(i, 'done');
  save();
  closeModal();
  openIssue(id);
};
export const showOpenIssues = () => {
  const open = state.issues.filter((i) => i.status !== 'done');
  if (open.length === 1) {
    openIssue(open[0].id);
    return;
  }
  state.activeTab = 'issues';
  state.issueListMode = 'active';
  save();
  render();
};
export const setIssueListMode = (mode) => {
  state.issueListMode = mode;
  try {
    save();
  } catch (e) {
    console.warn(e);
  }
  render();
};

export function issueCard(i) {
  const completed = issueCompletedAt(i),
    archiveDate = issueArchiveDate(i),
    archived = isIssueArchived(i);
  const p = state.myIssuePlanning?.[i.id] || {};
  const planning =
    i.status !== 'done'
      ? `<div class="meta" style="margin-top:5px">Meine Planung: ${p.estimatedMinutes ? formatPlanMinutes(p.estimatedMinutes) : 'noch nicht geschätzt'}${p.blocked ? ' · blockiert' : ''}</div>`
      : '';
  const timing =
    i.status === 'done' && completed
      ? `<div class="meta" style="margin-top:5px">Erledigt am ${completed.toLocaleDateString('de-DE')}${archived ? ' · archiviert' : ` · bleibt bis ${archiveDate.toLocaleDateString('de-DE')} sichtbar`}</div>`
      : '';
  return `<div class="issue" data-issue-action="openIssue" data-issue-id="${esc(i.id)}">
      <div class="row">
      <span class="pill ${i.priority === 'dringend' ? 'danger' : i.priority === 'hoch' ? 'warn' : ''}">${esc(i.priority)}</span><b>${esc(issueLocation(i))}</b>
      <div class="spacer"></div>
      <select class="btn tiny"  data-issue-action="setIssue" data-issue-id="${esc(i.id)}">
      <option value="open" ${i.status === 'open' ? 'selected' : ''}>offen</option>
      <option value="work" ${i.status === 'work' ? 'selected' : ''}>in Arbeit</option>
      <option value="done" ${i.status === 'done' ? 'selected' : ''}>erledigt</option></select></div>
      <div style="margin-top:7px">${esc(i.text)}</div>${issuePhoto(i)}${planning}${timing}<div class="row" style="margin-top:8px">
      <div class="meta">Gemeldet: ${new Date(i.created).toLocaleString('de-DE')}</div>
      <div class="spacer"></div>
      <button class="btn tiny" data-issue-action="editIssue" data-issue-id="${esc(i.id)}">Bearbeiten</button>${issueDeleteButton(i.id)}</div></div>`;
}
export function issuesView(issues = state.issues || []) {
  const mode = state.issueListMode || 'active';
  const active = issues
    .filter((i) => !isIssueArchived(i))
    .sort((a, b) => (a.status === 'done') - (b.status === 'done') || new Date(b.created) - new Date(a.created));
  const archived = issues
    .filter(isIssueArchived)
    .sort((a, b) => new Date(b.completedAt || b.created) - new Date(a.completedAt || a.created));
  const items = mode === 'archive' ? archived : active;
  const open = active.filter((i) => i.status !== 'done'),
    planned = open.reduce((sum, i) => sum + Number(state.myIssuePlanning?.[i.id]?.estimatedMinutes || 0), 0),
    unestimated = open.filter((i) => !state.myIssuePlanning?.[i.id]?.estimatedMinutes).length;
  return `<div class="section-title"><h2>Hinweise & Mängel</h2><div class="spacer"></div><button class="btn primary" data-issue-action="addIssue">+ Hinweis</button></div>
 <div class="segmented" style="margin-bottom:14px">
      <button class="${mode === 'active' ? 'active' : ''}" data-issue-action="setIssueListMode" data-issue-id="active">Aktuell (${active.length})</button>
      <button class="${mode === 'archive' ? 'active' : ''}" data-issue-action="setIssueListMode" data-issue-id="archive">Archiv (${archived.length})</button></div>
 ${mode === 'active' ? `<div class="card" style="margin-bottom:12px"><b>Meine offenen Aufgaben</b><div class="meta" style="margin-top:5px">${open.length} offen · ${formatPlanMinutes(planned)} geplant${unestimated ? ` · ${unestimated} noch ohne Zeitschätzung` : ''}</div></div>` : ''}
 ${mode === 'active' ? `<div class="notice" style="margin-bottom:12px">Erledigte Mängel bleiben noch 7 Tage in dieser Ansicht und werden danach automatisch ins Archiv verschoben.</div>` : ''}
 <div class="card">${items.length ? items.map(issueCard).join('') : `<div class="empty">${mode === 'archive' ? 'Noch keine archivierten Mängel.' : 'Keine aktuellen Hinweise oder Mängel.'}</div>`}</div>`;
}

function issueModal(html) {
  return modal(html, null, true);
}

function dispatch(event) {
  const element = event.target.closest('[data-issue-action]');
  if (!element) return;
  const { issueAction: action, issueId: id, details, dismiss } = element.dataset;
  if (element.matches('select')) {
    if (event.type !== 'change') return;
    if (action === 'setIssue') setIssue(id, element.value);
    if (action === 'setIssueAndStay') setIssueAndStay(id, element.value);
    return;
  }
  if (event.type !== 'click') return;
  if (dismiss) closeModal();
  switch (action) {
    case 'addIssue':
      return addIssue(element.dataset.room, element.dataset.outdoor, element.dataset.asset);
    case 'showOpenIssues':
      return showOpenIssues();
    case 'setIssueListMode':
      return setIssueListMode(id);
    case 'openIssue':
      return openIssue(id);
    case 'captureIssuePhoto':
      return captureIssuePhoto();
    case 'saveIssue':
      return saveIssue();
    case 'editIssue':
      return editIssue(id);
    case 'saveIssueEdit':
      return saveIssueEdit(id);
    case 'editIssuePlan':
      return editIssuePlan(id);
    case 'saveIssuePlan':
      return saveIssuePlan(id);
    case 'markIssueDone':
      return markIssueDone(id);
    case 'deleteIssue':
      return deleteIssue(id, details === 'true');
    case 'cancel':
      pendingPhoto = null;
      return closeModal();
    case 'closeModal':
      return closeModal();
  }
}

// ES modules initialize once, even when the work section is reopened.
if (typeof document !== 'undefined') {
  Object.assign(window, { issuesView, issueCard });
  document.addEventListener('click', dispatch);
  document.addEventListener('change', dispatch);
}
