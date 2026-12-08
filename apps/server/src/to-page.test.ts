// „In Seite umwandeln“ (owner 07.12.): a folder with exactly one page in it becomes that page.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { buildApp, type App } from './app.js';
import { loadConfig } from './config.js';
import { NoteService } from './notes/service.js';

let root: string;
let wiki: string;
let app: App;
let admin: string;
let eva: string;
let evaId: string;
let mountId: string;
const inject = (method: 'GET' | 'POST' | 'PUT', url: string, cookie: string, body?: unknown) =>
  app.server.inject({ method, url, ...(body === undefined ? { headers: { cookie } } : { payload: JSON.stringify(body), headers: { 'content-type': 'application/json', cookie } }) });
const session = (res: { cookies: { name: string; value: string }[] }) => `kw_session=${res.cookies.find((c) => c.name === 'kw_session')!.value}`;
const put = (path: string, text: string) => {
  mkdirSync(dirname(join(wiki, path)), { recursive: true });
  writeFileSync(join(wiki, path), text);
};
const text = (path: string) => readFileSync(join(wiki, path), 'utf8');
const there = (path: string) => existsSync(join(wiki, path));
const toPage = (folder: string, cookie = admin) => inject('POST', `/api/notes/${mountId}/to-page`, cookie, { folder });
const tree = async () => ((await inject('GET', `/api/tree/${mountId}`, admin)).json() as { path: string }[]).map((e) => e.path);

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'kaveyl-wiki-to-page-'));
  wiki = join(root, 'projekte', 'wiki');
  put('start.md', '# Start\n\n[a](Haus/Garten/index.md) [b](Haus/Garten) [c](Haus/Keller/Regal.md) [d](Haus/Keller)\n');
  put('Haus/index.md', '# Haus\n\nText\n');
  put('Haus/Garten/index.md', '# Garten\n\n![](assets/rose.png) [hoch](../../start.md)\n');
  put('Haus/Garten/assets/rose.png', 'png');
  put('Haus/Keller/index.md', '---\nicon: 📦\n---\n# Keller\n');
  put('Haus/Keller/Regal.md', '# Regal\n\n[zum Keller](index.md)\n');
  put('Haus/Dach/Ziegel.md', '# Ziegel\n');
  const config = { ...loadConfig({}), dataPath: join(root, 'data'), configPath: join(root, 'config'), localRoots: [join(root, 'projekte')], syncIntervalSec: 0, commitDelaySec: 0, webRoot: join(root, 'no-web') };
  app = await buildApp(config, { logger: false, nightlyFsck: false });
  await app.manager.start();
  admin = session(await app.server.inject({ method: 'POST', url: '/api/setup', payload: { email: 'admin@example.test', password: 'Sehr-geheim-Passwort-123' } }));
  app.db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('acl_default', 'write')").run();
  mountId = ((await inject('POST', '/api/mounts', admin, { type: 'local', source: wiki, name: 'Wiki' })).json() as { id: string }).id;
  evaId = ((await inject('POST', '/api/admin/users', admin, { email: 'eva@example.test', username: 'eva', password: 'Eva-Passwort-0001-lang' })).json() as { id: string }).id;
  app.db.prepare('UPDATE users SET must_change_password = 0').run();
  eva = session(await app.server.inject({ method: 'POST', url: '/api/login', payload: { email: 'eva@example.test', password: 'Eva-Passwort-0001-lang' } }));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await app.close();
  rmSync(root, { recursive: true, force: true });
});

it('a folder with only its own page: the page takes the name and place of the folder, links and pictures still work', async () => {
  expect((await inject('PUT', `/api/order/${mountId}`, admin, { folder: 'Haus', order: ['Keller', 'Garten', 'Dach'] })).statusCode).toBe(200);
  const res = await toPage('Haus/Garten');
  expect(res.json()).toEqual({ mountId, from: 'Haus/Garten/index.md', path: 'Haus/Garten.md', removed: null, cleared: true });
  expect(text('Haus/Garten.md')).toContain('![](Garten/assets/rose.png) [hoch](../start.md)');
  expect(text('start.md')).toContain('[a](Haus/Garten.md) [b](Haus/Garten)');
  expect(there('Haus/Garten/assets/rose.png')).toBe(true); // pictures stay where they are
  expect(await tree()).toContain('Haus/Garten.md');
  expect(await tree()).not.toContain('Haus/Garten');
  expect((await inject('GET', `/api/order/${mountId}`, admin)).json()).toMatchObject({ Haus: ['Keller', 'Garten.md', 'Dach'] });
});

it('a folder with one page and no own page: the page keeps its name, nothing is left of the folder', async () => {
  expect((await toPage('Haus/Dach')).json()).toMatchObject({ path: 'Haus/Ziegel.md', removed: null });
  expect(there('Haus/Dach')).toBe(false);
});

it('a blank own page does not count: it goes to the trash, links to it lead to the page', async () => {
  expect((await toPage('Haus/Keller')).json()).toMatchObject({ path: 'Haus/Regal.md', removed: 'Haus/Keller/index.md', cleared: true });
  expect(there('Haus/Keller')).toBe(false);
  expect(text('start.md')).toContain('[c](Haus/Regal.md) [d](Haus/Regal)');
  expect(text('Haus/Regal.md')).toContain('[zum Keller](Regal.md)');
  const trash = (await inject('GET', `/api/trash/${mountId}`, admin)).json() as { items: { paths?: string[]; path?: string }[] };
  expect(JSON.stringify(trash.items)).toContain('Haus/Keller/index.md');
});

it('several pages, or text on the own page: refused, nothing changes', async () => {
  put('Haus/Keller/index.md', '# Keller\n\nHier steht etwas.\n');
  expect((await toPage('Haus/Keller')).statusCode).toBe(403);
  put('Haus/Dach/Rinne.md', '# Rinne\n'); // not indexed yet – counts all the same
  expect((await toPage('Haus/Dach')).statusCode).toBe(403);
  put('Haus/Garten/Beet/Rose.md', '# Rose\n');
  expect((await toPage('Haus/Garten')).statusCode).toBe(403);
  // One page only, but deeper down.
  put('Tief/Unten/a.md', '# A\n');
  expect((await toPage('Tief')).statusCode).toBe(403);
  mkdirSync(join(wiki, 'Leer'));
  expect((await toPage('Leer')).statusCode).toBe(403);
  for (const p of ['Haus/Keller/Regal.md', 'Haus/Keller/index.md', 'Haus/Dach/Ziegel.md', 'Haus/Garten/index.md', 'Tief/Unten/a.md']) expect(there(p), p).toBe(true);
  expect((await toPage('Haus/Garten/index.md')).statusCode).toBe(404);
  expect((await toPage('')).statusCode).toBe(400);
  expect((await toPage('../x')).statusCode).toBe(400);
});

it('a page of that name already next to it: refused, nothing is overwritten', async () => {
  put('Haus/Garten.md', '# Anderer Garten\n');
  expect((await toPage('Haus/Garten')).statusCode).toBe(409);
  expect(text('Haus/Garten.md')).toBe('# Anderer Garten\n');
  expect(there('Haus/Garten/index.md')).toBe(true);
  // It would become the own page of the folder above.
  put('Haus/index/index.md', '# Index\n');
  expect((await toPage('Haus/index')).statusCode).toBe(400);
});

it('a folder with rights or an AI release of its own stays one: the page would lose them', async () => {
  const rule = await inject('POST', `/api/acl/${mountId}`, admin, { target: 'folder', path: 'Haus/Garten', subject: 'user', subjectId: evaId, level: 'none' });
  expect(rule.statusCode).toBe(200);
  expect((await toPage('Haus/Garten')).statusCode).toBe(403);
  expect((await toPage('Haus/Garten', eva)).statusCode).toBe(404); // nothing is revealed
  expect(there('Haus/Garten/index.md')).toBe(true);
  expect((await inject('GET', `/api/notes/${mountId}/Haus/Garten/index.md`, eva)).statusCode).toBe(404);
});

it('a page with a rule of its own keeps it', async () => {
  expect((await inject('POST', `/api/acl/${mountId}`, admin, { target: 'note', path: 'Haus/Garten/index.md', subject: 'user', subjectId: evaId, level: 'none' })).statusCode).toBe(200);
  expect((await toPage('Haus/Garten', eva)).statusCode).toBe(403);
  expect((await toPage('Haus/Garten')).statusCode).toBe(200);
  expect((await inject('GET', `/api/notes/${mountId}/Haus/Garten.md`, admin)).statusCode).toBe(200);
  expect((await inject('GET', `/api/notes/${mountId}/Haus/Garten.md`, eva)).statusCode).toBe(404);
});

it('needs write access to the folder and to the one above', async () => {
  await inject('POST', `/api/acl/${mountId}`, admin, { target: 'folder', path: 'Haus', subject: 'user', subjectId: evaId, level: 'read' });
  expect((await toPage('Haus/Garten', eva)).statusCode).toBe(403);
  expect(there('Haus/Garten/index.md')).toBe(true);
});

it('an encrypted folder has to be decrypted first', async () => {
  put('Haus/Dach/.kaveyl-wiki.yml', 'encrypted: age\n');
  expect((await toPage('Haus/Dach')).statusCode).toBe(403);
  expect(there('Haus/Dach/Ziegel.md')).toBe(true);
});

it('text saved into the blank page while the folder is being turned is never thrown away', async () => {
  const note = (await inject('GET', `/api/notes/${mountId}/Haus/Keller/index.md`, eva)).json() as { raw: string; hash: string };
  let free!: () => void;
  const held = new Promise<void>((r) => (free = r));
  void app.manager.locked(app.manager.get(mountId)!, 'Haus/Keller/index.md', () => held);
  // Eva's save waits for the page, and the conversion runs into that wait.
  const saving = inject('PUT', `/api/notes/${mountId}/Haus/Keller/index.md`, eva, { raw: `${note.raw}\nWICHTIG\n`, baseHash: note.hash }).then((r) => r);
  await new Promise((r) => setTimeout(r, 200));
  const turning = toPage('Haus/Keller').then((r) => r);
  await new Promise((r) => setTimeout(r, 1000));
  free();
  expect((await saving).statusCode).toBe(200);
  expect((await turning).json()).toMatchObject({ path: 'Haus/Regal.md', removed: null, cleared: false });
  expect(text('Haus/Keller/index.md')).toContain('WICHTIG');
});

it('a page added to the folder meanwhile, or a blank page that cannot go: the folder stays, with its place and followers', async () => {
  expect((await inject('PUT', `/api/order/${mountId}`, admin, { folder: 'Haus', order: ['Keller', 'Garten', 'Dach'] })).statusCode).toBe(200);
  expect((await inject('PUT', '/api/watches', eva, { mountId, path: 'Haus/Keller', isDir: true, badge: true })).statusCode).toBe(200);
  vi.spyOn(NoteService.prototype, 'delete').mockRejectedValueOnce(new Error('disk'));
  const res = await toPage('Haus/Keller');
  expect(res.statusCode).toBe(200);
  expect(res.json()).toMatchObject({ path: 'Haus/Regal.md', removed: null, cleared: false });
  expect(there('Haus/Keller/index.md')).toBe(true);
  expect((await inject('GET', `/api/order/${mountId}`, admin)).json()).toMatchObject({ Haus: ['Keller', 'Garten', 'Dach'] });
  expect((await inject('GET', '/api/watches', eva)).body).toContain('"path":"Haus/Keller"');
});

it('a followed folder is followed as a page: a rule on the page hides its name, too', async () => {
  expect((await inject('PUT', '/api/watches', eva, { mountId, path: 'Haus/Dach', isDir: true, badge: true })).statusCode).toBe(200);
  expect((await toPage('Haus/Dach')).statusCode).toBe(200);
  expect((await inject('GET', '/api/watches', eva)).body).toMatch(/"path":"Haus\/Ziegel.md","isDir":false/);
  expect((await inject('POST', `/api/acl/${mountId}`, admin, { target: 'note', path: 'Haus/Ziegel.md', subject: 'user', subjectId: evaId, level: 'none' })).statusCode).toBe(200);
  expect((await inject('GET', '/api/watches', eva)).body).not.toContain('Ziegel');
});

it('hidden folders are left alone: empty folders inside a repository belong to it', async () => {
  mkdirSync(join(wiki, 'Haus/Dach/.git/refs'), { recursive: true });
  expect((await toPage('Haus/Dach')).json()).toMatchObject({ path: 'Haus/Ziegel.md', cleared: true });
  expect(there('Haus/Dach/.git/refs')).toBe(true);
});
