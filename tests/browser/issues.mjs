import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { stateWithSql } from '../../api/state.js';
import { authSessionFixture } from '../fixtures/auth-session.js';
import { browserFixture } from './helpers/fixture.js';

delete process.env.ORGANIZATION_API_URL;
const db = new PGlite();
const { browser, origin, close } = await browserFixture();
try {
  await db.exec(readFileSync('scripts/schema.sql', 'utf8'));
  const errors = [],
    alerts = [],
    actions = [];
  const profiles = ['admin', 'cleaner'].map((role) => ({
    id: role,
    name: 'Synthetic',
    role,
    permissions: {},
    active: true,
  }));
  let adminPage,
    seeded = false,
    fail = true;
  const sql = async (parts, ...values) =>
    (
      await db.query(
        parts.reduce((s, p, i) => s + '$' + i + p),
        values,
      )
    ).rows;
  const stored = async () => (await sql`SELECT image_data_url FROM ecg_issue_media`)[0]?.image_data_url;
  for (const profile of profiles) {
    const page = await browser.newPage({ viewport: { width: profile.role === 'admin' ? 1280 : 390, height: 900 } });
    page.setDefaultTimeout(7500);
    const { cookie, user } = await authSessionFixture(profile.id);
    const adapter = async (parts, ...values) =>
      parts[0].includes('ecg_app_sessions') ? [user] : sql(parts, ...values);
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    page.on('dialog', async (d) => {
      alerts.push(d.message());
      await d.accept();
    });
    await page.route('**/*', async (route) => {
      const request = route.request(),
        url = new URL(request.url());
      if (url.origin !== origin) return route.abort();
      if (!url.pathname.startsWith('/api/')) return route.continue();
      if (url.pathname === '/api/auth/session')
        return route.fulfill({ json: { user: { ...profile, appUserId: profile.id } } });
      if (url.pathname === '/api/calendar')
        return route.fulfill({ json: { events: [], syncedAt: new Date().toISOString() } });
      assert.equal(url.pathname, '/api/state');
      if (!seeded) {
        const data = await page.evaluate(() => {
          const x = structuredClone(initialState);
          for (const key in x) if (Array.isArray(x[key])) x[key] = [];
          x.settings = { cloudSync: true, calendarLastSync: new Date().toISOString() };
          return x;
        });
        data.users = profiles;
        await sql`INSERT INTO app_state(id,data) VALUES ('main',${JSON.stringify(data)}::jsonb)`;
        seeded = true;
      }
      const method = request.method(),
        body = request.postDataJSON();
      if (method === 'PATCH') {
        actions.push(Object.keys(body)[0]);
        if (fail) {
          fail = false;
          return route.fulfill({ status: 503, json: { error: 'synthetic failure' } });
        }
      }
      const response = {
        headers: {},
        setHeader(k, v) {
          this.headers[k] = v;
        },
        status(status) {
          this.code = status;
          return this;
        },
        json(json) {
          this.payload = { json };
        },
        send(body) {
          this.payload = { body };
        },
        end() {
          this.payload = { body: '' };
        },
      };
      await stateWithSql(
        { method, query: Object.fromEntries(url.searchParams), headers: { cookie }, body },
        response,
        adapter,
      );
      if (response.code >= 400) errors.push([method, response.code, response.payload.json?.error]);
      return route.fulfill({ status: response.code, headers: response.headers, ...response.payload });
    });
    const click = (name) =>
      page
        .locator('[data-issue-action="' + name + '"]')
        .last()
        .click();
    async function checkDom() {
      const attrs = await page
        .locator('.issue,.issue *,[data-issue-action],#modalRoot *,.main .segmented *')
        .evaluateAll((nodes) => nodes.flatMap((n) => n.getAttributeNames().filter((key) => key.startsWith('on'))));
      assert.deepEqual(attrs, []);
    }
    async function photo(color) {
      const image = await page.evaluate((c) => {
        const canvas = document.createElement('canvas'),
          ctx = canvas.getContext('2d');
        ctx.fillStyle = c;
        ctx.fillRect(0, 0, 300, 150);
        return canvas.toDataURL().split(',')[1];
      }, color);
      const chooser = page.waitForEvent('filechooser');
      await click('captureIssuePhoto');
      await (
        await chooser
      ).setFiles({ name: 'fixture.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') });
      await page.waitForFunction(() => document.querySelector('#photoPreview img')?.src.startsWith('data:image/jpeg'));
    }
    await page.goto(origin + '/?bereich=maengel');
    await page.locator('[data-issue-action="addIssue"]').waitFor();
    await checkDom();
    if (profile.role === 'cleaner') {
      await page.locator('.issue').waitFor();
      assert.equal(await page.locator('[data-issue-action="deleteIssue"]').count(), 0);
      await click('openIssue');
      await checkDom();
      assert.equal(await page.locator('[data-issue-action="deleteIssue"]').count(), 0);
      await page.close();
      continue;
    }
    for (let n = 0; n < 2; n++) {
      await page.locator('#workSectionSelect').selectOption('inventar');
      await page.waitForURL('**/?bereich=inventar');
      await page.locator('#workSectionSelect').selectOption('maengel');
      await page.waitForURL('**/?bereich=maengel');
    }
    await click('addIssue');
    await checkDom();
    await page.fill('#isText', 'Synthetic report');
    await photo('red');
    await click('saveIssue');
    await page.waitForFunction(() => document.querySelector('#isText')?.dataset.saving === '');
    assert.match(alerts.at(-1), /synthetic failure/);
    assert.equal(await page.inputValue('#isText'), 'Synthetic report');
    await click('saveIssue');
    await page.locator('.issue').waitFor();
    await checkDom();
    const original = await stored();
    assert.ok(original);
    await click('openIssue');
    await checkDom();
    await page.waitForFunction(() => document.querySelector('.modal img.photo')?.naturalWidth > 0);
    await click('editIssue');
    await checkDom();
    await page.fill('#eiText', 'Edited');
    await photo('blue');
    const saved = page.waitForResponse(
      (r) => r.request().method() === 'PUT' && r.request().postDataJSON().changes?.issues,
    );
    await click('saveIssueEdit');
    assert.equal((await saved).status(), 200);
    assert.notEqual(await stored(), original);
    await page.reload();
    await page.locator('.issue').getByText('Edited').waitFor();
    await click('openIssue');
    await page.waitForFunction(() => document.querySelector('.modal img.photo')?.naturalWidth > 0);
    const done = page.waitForResponse(
      (r) => r.request().method() === 'PUT' && r.request().postDataJSON().changes?.issues,
    );
    await click('markIssueDone');
    assert.equal((await done).status(), 200);
    assert.equal(await page.inputValue('#issueQuickStatus'), 'done');
    await page.locator('.modal-close').click();
    await page.locator('.issue').waitFor();
    // Check a second role against this same persisted record before deleting.
    adminPage = page;
  }
  await adminPage.locator('.issue [data-issue-action="deleteIssue"]').click();
  await adminPage.locator('.issue').waitFor({ state: 'detached' });
  assert.equal(await stored(), undefined);
  assert.deepEqual(actions, ['createIssue', 'createIssue', 'deleteIssueId']);
  assert.deepEqual(errors, []);
  console.log(
    'PASS: real browser, synthetic state handler, issue lifecycle, photo replacement, retry, roles, DOM and navigation',
  );
} finally {
  await close();
  await db.close();
}
