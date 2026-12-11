import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Miniflare } from 'miniflare';
import { afterAll, describe, expect, it } from 'vitest';
import { FONDS_BOOK_NAME, estEntretienFonds } from '../worker/fund-do.js';

/**
 * THE FRESH START (founder's card 2026-12-10, « All three apps and the fund
 * desk »), on the REAL bundle under workerd, and then end to end: the
 * workflow's own driver (scripts/remise-a-zero.mjs) run as a process against
 * this Worker, with Cloudflare's object list played by a local stand-in, and
 * the outcome asked of the BOOK (its claims and its fund), never of the
 * driver's words.
 *
 * The stand-in's bounds: it answers only the three reads the driver makes,
 * in the shapes Cloudflare documents (`success`, `result`, and
 * `result_info.cursor` for the object list, paged), and it says an object
 * « holds data » exactly when the book, read with the fund key, holds a claim
 * or a declared fund. It never claims anything about Cloudflare's timing.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const DRIVER = join(ROOT, 'scripts', 'remise-a-zero.mjs');
const WORKFLOW = join(ROOT, '.github', 'workflows', 'remise-a-zero.yml');
const SCRIPT = 'dist/worker/worker.mjs';
const WRANGLER_TOML = join(HERE, '..', 'wrangler.toml');
const COMPATIBILITY_DATE = /^compatibility_date = "([^"]+)"$/m.exec(readFileSync(WRANGLER_TOML, 'utf8'))?.[1];
if (COMPATIBILITY_DATE === undefined) throw new Error('wrangler.toml names no compatibility_date');
const BASE = 'http://fonds.local';
const LIMIT = 90_000;

const OPS_KEY = 'test-cle-fonds-0001';
const CLE = 'test-cle-remise-0002';
const RESTORE_KEY = 'test-cle-restauration-0003';
const OTHER = 'test-cle-autre-0004';
const ZERO = '00000000-00000000-00000000-00000000000000000000000000000000';
const empreinte = (classe: string, id: string): string => createHash('sha256').update(`${classe}:${id}`, 'utf8').digest('hex');

const { unstable_readConfig } = await import('wrangler');
const config = unstable_readConfig({ config: WRANGLER_TOML });
const SQLITE_CLASSES = new Set((config.migrations ?? []).flatMap((m) => m.new_sqlite_classes ?? []));
const BINDINGS = config.durable_objects.bindings;

type Answer = { status: number; body: unknown };
const started: Miniflare[] = [];
const servers: Server[] = [];
afterAll(async () => {
  await Promise.all(started.map((mf) => mf.dispose().catch(() => undefined)));
  for (const s of servers) s.close();
}, LIMIT);

interface Book {
  readonly mf: Miniflare;
  readonly dir: string;
}

function worker(keys: { cle?: string } = {}): Book {
  const bindings: Record<string, string> = { PROTECTION_OPS_SECRET: OPS_KEY, RESTAURATION_CLE: RESTORE_KEY };
  if (keys.cle !== undefined) bindings.REMISE_A_ZERO_CLE = keys.cle;
  const dir = mkdtempSync(join(tmpdir(), 'fonds-remise-'));
  const mf = new Miniflare({
    modules: true,
    scriptPath: SCRIPT,
    compatibilityDate: COMPATIBILITY_DATE,
    durableObjects: Object.fromEntries(
      BINDINGS.map((b) => [b.name, { className: b.class_name, useSQLite: SQLITE_CLASSES.has(b.class_name) }]),
    ),
    durableObjectsPersist: dir,
    bindings,
  });
  started.push(mf);
  return { mf, dir };
}

/** Every object file miniflare has written: one per object ever reached. */
function objectFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name));
      else if (/^[0-9a-f]{64}\.sqlite$/.test(e.name)) out.push(e.name);
    }
  };
  walk(dir);
  return out.sort();
}

const bearer = (key: string): Record<string, string> => ({ Authorization: `Bearer ${key}` });

async function call(book: Book, path: string, init: RequestInit = {}): Promise<Answer> {
  const res = await book.mf.dispatchFetch(`${BASE}${path}`, init);
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    // not JSON: kept as text
  }
  return { status: res.status, body };
}

const door = (book: Book, headers: Record<string, string>, body: unknown): Promise<Answer> =>
  call(book, '/ops/remise-a-zero', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

async function bookId(book: Book): Promise<string> {
  const ns = await book.mf.getDurableObjectNamespace('FONDS');
  return ns.idFromName(FONDS_BOOK_NAME).toString();
}

async function openClaim(book: Book, orderId: string): Promise<void> {
  const r = await call(book, '/claims', {
    method: 'POST',
    headers: { ...bearer(OPS_KEY), 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, reason: 'test', faultClass: 'buyer', amountFcfa: 1500, evidenceBundleId: 'test' }),
  });
  expect(r.status, `claim ${orderId} opened`).toBe(201);
}

async function declareFund(book: Book): Promise<void> {
  const r = await call(book, '/fund', {
    method: 'PUT',
    headers: { ...bearer(OPS_KEY), 'Content-Type': 'application/json' },
    body: JSON.stringify({ commandId: `cmd-${Math.random()}`, balanceFcfa: 50_000 }),
  });
  expect(r.status, 'fund declared').toBeLessThan(300);
}

/** What the book itself holds, read with the fund key. */
async function holds(book: Book): Promise<{ claims: number; fund: number }> {
  const claims = await call(book, '/claims', { headers: bearer(OPS_KEY) });
  const fund = await call(book, '/fund', { headers: bearer(OPS_KEY) });
  expect(claims.status).toBe(200);
  expect(fund.status).toBe(200);
  return { claims: (claims.body as { claims: unknown[] }).claims.length, fund: (fund.body as { declarationCount: number }).declarationCount };
}

const REFUSED: Answer = { status: 401, body: { error: 'unauthorized' } };

describe('the fresh-start door opens only with its own key, and reaches nothing otherwise', () => {
  it(
    'no key, a wrong key, the fund key or the restore key get the one 401 — and with the key unset nothing opens it',
    async () => {
      const id = '0'.repeat(64);
      for (const keys of [{ cle: CLE }, {}, { cle: '' }]) {
        const book = worker(keys);
        const real = await bookId(book);
        for (const headers of [{}, bearer(OTHER), { Authorization: 'Bearer ' }, bearer(OPS_KEY), bearer(RESTORE_KEY), ...(keys.cle === CLE ? [] : [bearer(CLE)])]) {
          for (const action of ['effacer', 'redemarrer', 'lire']) {
            for (const target of [id, real]) {
              expect(await door(book, headers, { classe: 'FONDS', id: target, action }), `${JSON.stringify(keys)} ${JSON.stringify(headers)} ${action}`).toStrictEqual(REFUSED);
            }
          }
        }
        expect(objectFiles(book.dir), 'no object was reached').toEqual([]);
      }
    },
    LIMIT,
  );

  it(
    'from outside, any path holding /__remise-a-zero/ is a 404 before every key — even with the fund key, whose pass-through would reach the book',
    async () => {
      const book = worker({ cle: CLE });
      for (const path of ['/__remise-a-zero/effacer', '/claims/__remise-a-zero/effacer', '/x/__remise-a-zero/redemarrer']) {
        for (const headers of [bearer(OPS_KEY), bearer(CLE)]) {
          const r = await call(book, path, { method: 'POST', headers });
          expect(r, path).toStrictEqual({ status: 404, body: { error: 'not_found' } });
        }
      }
      expect(objectFiles(book.dir), 'no object was reached').toEqual([]);
    },
    LIMIT,
  );

  it(
    'its key opens nothing of the book, only POST is the door, and each wrong field is a 400 that names it before any object is touched',
    async () => {
      const book = worker({ cle: CLE });
      const real = await bookId(book);
      expect(await call(book, '/claims', { headers: bearer(CLE) })).toStrictEqual(REFUSED);
      for (const method of ['GET', 'PUT', 'DELETE']) {
        const r = await book.mf.dispatchFetch(`${BASE}/ops/remise-a-zero`, { method, headers: bearer(CLE) });
        expect(r.status, method).toBe(405);
        await r.arrayBuffer();
      }
      const bad = (champ: string) => ({ status: 400, body: { ok: false, raison: 'champ_invalide', champ } });
      expect(await door(book, bearer(CLE), [])).toStrictEqual({ status: 400, body: { ok: false, raison: 'corps_invalide' } });
      expect(await door(book, bearer(CLE), {})).toStrictEqual(bad('classe'));
      expect(await door(book, bearer(CLE), { classe: 'fonds', id: real, action: 'effacer' })).toStrictEqual(bad('classe'));
      expect(await door(book, bearer(CLE), { classe: 'FONDS', action: 'effacer' })).toStrictEqual(bad('id'));
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id: real.toUpperCase(), action: 'effacer' })).toStrictEqual(bad('id'));
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id: FONDS_BOOK_NAME, action: 'effacer' })).toStrictEqual(bad('id'));
      // 64 hex that this namespace never made: the runtime refuses the id itself.
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id: 'f'.repeat(64), action: 'effacer' })).toStrictEqual(bad('id'));
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id: real, action: 'restaurer' })).toStrictEqual(bad('action'));
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id: real, action: 'effacer', nom: 'x' })).toStrictEqual({
        status: 400,
        body: { ok: false, raison: 'champ_inconnu', champ: 'nom' },
      });
      expect(objectFiles(book.dir), 'no refused call reached an object').toEqual([]);
    },
    LIMIT,
  );

  it(
    'its classes are exactly the SQLite books wrangler.toml declares, and so is the workflow’s list',
    async () => {
      const { CLASSES_REMISE } = await import('../worker/remise-a-zero.js');
      const declared = Object.fromEntries(BINDINGS.filter((b) => SQLITE_CLASSES.has(b.class_name)).map((b) => [b.name, b.class_name]));
      expect([...CLASSES_REMISE].sort()).toStrictEqual(Object.keys(declared).sort());
      const m = /CLASSES: '(\{[^']+\})'/.exec(readFileSync(WORKFLOW, 'utf8'));
      expect(m, 'the workflow names its classes').not.toBeNull();
      expect(JSON.parse((m as RegExpExecArray)[1] as string)).toStrictEqual(declared);
    },
    LIMIT,
  );
});

describe('lire changes nothing and says, as counts only, what the book holds', () => {
  it(
    'a full book answers its entries; the book is unchanged; once emptied it answers nothing, and after the fund page is read only the book’s own running-total keys — no key name ever leaves the Worker',
    async () => {
      const book = worker({ cle: CLE });
      await openClaim(book, 'ord-test-1');
      await openClaim(book, 'ord-test-2');
      await declareFund(book);
      const id = await bookId(book);
      const avant = await holds(book);

      const plein = await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'lire' });
      expect(plein.status, JSON.stringify(plein.body)).toBe(200);
      const b = plein.body as Record<string, unknown>;
      expect(Object.keys(b).sort()).toStrictEqual(['alarme', 'cles', 'empreinte', 'entretien', 'lu', 'ok', 'plus']);
      expect(b).toMatchObject({ ok: true, lu: true, plus: false, alarme: false, empreinte: empreinte('FONDS', id) });
      expect((b.cles as number) - (b.entretien as number), 'two claims and a declared fund are entries').toBeGreaterThanOrEqual(3);
      expect(await holds(book), 'lire wrote nothing and erased nothing').toStrictEqual(avant);
      // Asked again, the book answers the same counts: the first read added no key and took none away.
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'lire' })).toStrictEqual(plein);
      // Counts and the fingerprint only: no string in the answer but those the door itself makes.
      expect(Object.values(b).filter((v) => typeof v === 'string')).toStrictEqual([empreinte('FONDS', id)]);

      expect((await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'effacer' })).status).toBe(200);
      expect((await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'redemarrer' })).status).toBe(202);
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'lire' })).toStrictEqual({
        status: 200,
        body: { ok: true, lu: true, cles: 0, entretien: 0, plus: false, alarme: false, empreinte: empreinte('FONDS', id) },
      });
      // The console opens the fund page of the empty book: the book builds its running total (seen live, 2026-12-11).
      expect(await holds(book)).toStrictEqual({ claims: 0, fund: 0 });
      const relu = await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'lire' });
      expect(relu.status).toBe(200);
      const r = relu.body as { cles: number; entretien: number };
      expect(r.cles, 'the read wrote the book’s own keys').toBeGreaterThan(0);
      expect(r.entretien, 'every one of them is housekeeping').toBe(r.cles);
    },
    LIMIT,
  );

  it('the housekeeping rule names only the running-total keys, never a claim, a declaration or the journal', () => {
    for (const cle of ['total:committed', 'seq:closed', 'seq:build', 'build:0001']) expect(estEntretienFonds(cle), cle).toBe(true);
    for (const cle of ['claim:ord-1', 'decl:0001', 'journal:0001', 'seq:decl', 'seq:journal', 'consumed:x', 'open:ord-1', 'closed:ord-1', 'solvency:last', 'total:', 'build'])
      expect(estEntretienFonds(cle), cle).toBe(false);
  });
});

describe('effacer empties the whole book and restarts it', () => {
  it(
    'claims and the declared fund are gone, the book answers empty',
    async () => {
      const book = worker({ cle: CLE });
      await openClaim(book, 'ord-test-1');
      await openClaim(book, 'ord-test-2');
      await declareFund(book);
      expect((await holds(book)).claims).toBe(2);
      const id = await bookId(book);

      expect(await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'effacer' })).toStrictEqual({
        status: 200,
        // Local storage answers the zero bookmark; Cloudflare's names the moment just before.
        body: { ok: true, efface: true, avant: ZERO, empreinte: empreinte('FONDS', id) },
      });
      expect(await door(book, bearer(CLE), { classe: 'FONDS', id, action: 'redemarrer' })).toStrictEqual({
        status: 202,
        body: { ok: true, redemarre: true, empreinte: empreinte('FONDS', id) },
      });
      expect(await holds(book)).toStrictEqual({ claims: 0, fund: 0 });
      // A fresh book takes a new claim as its first.
      await openClaim(book, 'ord-test-1');
      expect((await holds(book)).claims).toBe(1);
    },
    LIMIT,
  );
});

// ── end to end: the workflow's own driver against this Worker ───────────────

interface Stand {
  readonly url: string;
  accounts: number;
  readonly reads: string[];
}

/** Cloudflare's three reads, as the driver makes them (see the bounds above). */
async function standIn(book: Book, objectsOf: () => Promise<string[]>, flagFrozen = false): Promise<Stand> {
  const stand: { url: string; accounts: number; reads: string[] } = { url: '', accounts: 1, reads: [] };
  const server = createServer((req, res) => {
    void (async () => {
      const u = new URL(req.url ?? '/', 'http://x');
      stand.reads.push(u.pathname);
      const send = (b: unknown, status = 200) => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(b));
      };
      if (req.headers.authorization !== 'Bearer test-cf-token') return send({ success: false, errors: [{ code: 10000 }] }, 403);
      if (u.pathname === '/accounts') return send({ success: true, result: Array.from({ length: stand.accounts }, (_, i) => ({ id: `acct${i}` })) });
      if (u.pathname === '/accounts/acct0/workers/durable_objects/namespaces') {
        return send({
          success: true,
          result: [
            { id: 'ns-fonds', name: 'protection-service_FondsDO', script: 'protection-service', class: 'FondsDO' },
            // Another Worker with a class of the same name: never this run's.
            { id: 'ns-autre', name: 'copie_FondsDO', script: 'protection-service-exercice', class: 'FondsDO' },
          ],
        });
      }
      if (u.pathname === '/accounts/acct0/workers/durable_objects/namespaces/ns-fonds/objects') {
        const h = await holds(book);
        const ids = await objectsOf();
        // Paged one at a time, so the cursor road is walked.
        const at = Number(u.searchParams.get('cursor') ?? '0');
        // Frozen: as the live list behaved on 2026-12-10, still marking an object as holding data after its erase.
        const page = ids.slice(at, at + 1).map((id) => ({ id, hasStoredData: flagFrozen || h.claims > 0 || h.fund > 0 }));
        return send({ success: true, result: page, result_info: { count: page.length, cursor: at + 1 < ids.length ? String(at + 1) : '' } });
      }
      if (u.pathname.startsWith('/accounts/acct0/workers/durable_objects/namespaces/ns-autre')) return send({ success: false, errors: [{ code: 1 }] }, 500);
      return send({ success: false, errors: [{ code: 7003 }] }, 404);
    })();
  });
  servers.push(server);
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  const addr = server.address();
  if (addr === null || typeof addr === 'string') throw new Error('no address');
  stand.url = `http://127.0.0.1:${addr.port}`;
  return stand as Stand;
}

function drive(action: string, env: Record<string, string>): Promise<{ code: number; out: string }> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [DRIVER, action], { env: { PATH: process.env.PATH ?? '', ...env } });
    let out = '';
    child.stdout.on('data', (c: Buffer) => (out += c.toString()));
    child.stderr.on('data', (c: Buffer) => (out += c.toString()));
    child.on('close', (code) => resolve({ code: code ?? -1, out }));
  });
}

describe('end to end: the workflow’s driver empties the live book through the door', () => {
  it(
    'compter changes nothing; effacer empties the book and counts it empty; a second effacer is safe',
    async () => {
      const book = worker({ cle: CLE });
      await openClaim(book, 'ord-test-1');
      await declareFund(book);
      const id = await bookId(book);
      // The book's object, and one more object of the same class that only ever answered empty.
      const ns = await book.mf.getDurableObjectNamespace('FONDS');
      const spare = ns.idFromName('jamais-ecrit').toString();
      const stand = await standIn(book, async () => [id, spare]);
      const url = (await book.mf.ready).toString().replace(/\/$/, '');
      const env = { CLOUDFLARE_API_TOKEN: 'test-cf-token', CF_API_BASE: stand.url, WORKER_SCRIPT: 'protection-service', CLASSES: '{"FONDS":"FondsDO"}' };

      const compter = await drive('compter', env);
      expect(compter.code, compter.out).toBe(0);
      expect(compter.out).toContain('protection-service · FONDS before: 2 objects, 2 holding data');
      expect((await holds(book)).claims, 'compter changed nothing').toBe(1);

      const effacer = await drive('effacer', { ...env, BASE: url, CLE });
      expect(effacer.code, effacer.out).toBe(0);
      expect(effacer.out).toContain('FONDS: 2 of 2 objects emptied and restarted');
      expect(effacer.out).toContain('FONDS after: 2 objects, 0 holding data');
      expect(effacer.out).toContain('protection-service: empty.');
      expect(effacer.out, 'no object id is printed').not.toContain(id);
      // Asked of the book, not of the driver.
      expect(await holds(book)).toStrictEqual({ claims: 0, fund: 0 });
      expect(stand.reads.some((p) => p.includes('ns-autre')), 'the other Worker’s objects were never listed').toBe(false);

      const again = await drive('effacer', { ...env, BASE: url, CLE });
      expect(again.code, again.out).toBe(0);
      expect(await holds(book)).toStrictEqual({ claims: 0, fund: 0 });
    },
    LIMIT,
  );

  it(
    'Cloudflare’s list still marking erased objects: the run trusts each object’s own answer and says the list is behind; an object that appeared during the run stops it',
    async () => {
      const book = worker({ cle: CLE });
      await openClaim(book, 'ord-test-1');
      await declareFund(book);
      const id = await bookId(book);
      const ns = await book.mf.getDurableObjectNamespace('FONDS');
      const later = ns.idFromName('ecrit-pendant').toString();
      let lists = 0;
      // The first list is the run's « before »; every later one also holds an object written while it ran.
      const stand = await standIn(book, async () => (lists++ === 0 ? [id] : [id, later]), true);
      const url = (await book.mf.ready).toString().replace(/\/$/, '');
      const env = { CLOUDFLARE_API_TOKEN: 'test-cf-token', CF_API_BASE: stand.url, WORKER_SCRIPT: 'protection-service', CLASSES: '{"FONDS":"FondsDO"}', BASE: url, CLE };

      const appeared = await drive('effacer', env);
      expect(appeared.code, appeared.out).toBe(1);
      expect(appeared.out).toContain('FONDS: 1 of 1 objects emptied and restarted');
      expect(appeared.out).toContain('1 object(s) appeared while the run went');
      expect(await holds(book), 'its own object was still emptied').toStrictEqual({ claims: 0, fund: 0 });

      await openClaim(book, 'ord-test-2');
      lists = 0;
      const stale = await standIn(book, async () => [id], true);
      const behind = await drive('effacer', { ...env, CF_API_BASE: stale.url });
      expect(behind.code, behind.out).toBe(0);
      expect(behind.out).toContain('FONDS after: 1 objects, 1 holding data');
      expect(behind.out).toContain('every object answered that it was emptied');
      expect(behind.out).not.toContain('protection-service: empty.');
      expect(await holds(book), 'asked of the book: empty').toStrictEqual({ claims: 0, fund: 0 });
    },
    LIMIT,
  );

  it(
    'compter with the run’s key asks every object the list marks: it says which still hold entries and changes nothing; after effacer the same marks read as holding nothing',
    async () => {
      const book = worker({ cle: CLE });
      await openClaim(book, 'ord-test-1');
      await declareFund(book);
      const id = await bookId(book);
      // Frozen: the list marks the book whatever it holds, as the live list did for hours on 2026-12-11.
      const stand = await standIn(book, async () => [id], true);
      const url = (await book.mf.ready).toString().replace(/\/$/, '');
      const env = { CLOUDFLARE_API_TOKEN: 'test-cf-token', CF_API_BASE: stand.url, WORKER_SCRIPT: 'protection-service', CLASSES: '{"FONDS":"FondsDO"}', BASE: url, CLE };

      const plein = await drive('compter', env);
      expect(plein.code, plein.out).toBe(0);
      expect(plein.out).toMatch(/FONDS asked one by one: of 1 marked, 0 hold nothing, 0 hold only their own housekeeping, 1 hold entries \([1-9][0-9]* in all\)/);
      expect(plein.out).toContain('1 object(s) the list marks still hold entries');
      expect(plein.out, 'no object id is printed').not.toContain(id);
      expect((await holds(book)).claims, 'compter changed nothing').toBe(1);

      const effacer = await drive('effacer', env);
      expect(effacer.code, effacer.out).toBe(0);
      const ns = await book.mf.getDurableObjectNamespace('FONDS');
      const jamais = ns.idFromName('jamais-ecrit').toString();
      // The emptied book (whose fund page the stand-in reads, as the console did) and an object that never held anything.
      const stand2 = await standIn(book, async () => [id, jamais], true);
      const vide = await drive('compter', { ...env, CF_API_BASE: stand2.url });
      expect(vide.code, vide.out).toBe(0);
      expect(vide.out).toContain('protection-service · FONDS before: 2 objects, 2 holding data');
      expect(vide.out).toContain('FONDS asked one by one: of 2 marked, 1 hold nothing, 1 hold only their own housekeeping, 0 hold entries (0 in all)');
      expect(await holds(book)).toStrictEqual({ claims: 0, fund: 0 });

      // An object the door cannot read (here an id this book never made) stops the count: it is not complete.
      const stand3 = await standIn(book, async () => [id, 'f'.repeat(64)], true);
      const rate = await drive('compter', { ...env, CF_API_BASE: stand3.url });
      expect(rate.code, rate.out).toBe(1);
      expect(rate.out).toContain('FONDS asked one by one: of 2 marked, 0 hold nothing, 1 hold only their own housekeeping, 0 hold entries (0 in all), 1 could not be read');
      expect(rate.out).toContain('1 object(s) could not be read, so this count is not complete');
      expect(await holds(book)).toStrictEqual({ claims: 0, fund: 0 });

      // Without the key, compter only counts, as before.
      const seul = await drive('compter', { CLOUDFLARE_API_TOKEN: 'test-cf-token', CF_API_BASE: stand.url, WORKER_SCRIPT: 'protection-service', CLASSES: '{"FONDS":"FondsDO"}' });
      expect(seul.code, seul.out).toBe(0);
      expect(seul.out).not.toContain('asked one by one');
    },
    LIMIT,
  );

  it(
    'a key some Cloudflare places do not know yet (401 just after the door opened) is asked again, never counted as a refusal',
    async () => {
      const book = worker({ cle: CLE });
      await openClaim(book, 'ord-test-1');
      const id = await bookId(book);
      const stand = await standIn(book, async () => [id]);
      const url = (await book.mf.ready).toString().replace(/\/$/, '');
      // In front of the real door: the first two asks that name an object get the 401 of a place
      // still on the old key list (seen live on Séra, 2026-12-11); everything else goes through.
      let refused = 0;
      const front = createServer((req, res) => {
        const parts: Buffer[] = [];
        req.on('data', (c: Buffer) => parts.push(c));
        req.on('end', () => {
          void (async () => {
            const body = Buffer.concat(parts).toString();
            if (body.includes('"classe"') && refused < 2) {
              refused += 1;
              res.writeHead(401, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'unauthorized' }));
              return;
            }
            const r = await fetch(`${url}${req.url ?? '/'}`, { method: req.method, headers: { Authorization: String(req.headers.authorization ?? ''), 'Content-Type': 'application/json' }, body: req.method === 'POST' ? body : undefined });
            res.writeHead(r.status, { 'Content-Type': 'application/json' });
            res.end(await r.text());
          })();
        });
      });
      servers.push(front);
      await new Promise<void>((r) => front.listen(0, '127.0.0.1', () => r()));
      const addr = front.address();
      if (addr === null || typeof addr === 'string') throw new Error('no address');
      const env = { CLOUDFLARE_API_TOKEN: 'test-cf-token', CF_API_BASE: stand.url, WORKER_SCRIPT: 'protection-service', CLASSES: '{"FONDS":"FondsDO"}', BASE: `http://127.0.0.1:${addr.port}`, CLE, ATTENTE_CLE_MS: '20000' };

      const run = await drive('effacer', env);
      expect(refused, 'the stand-in did refuse twice').toBe(2);
      expect(run.code, run.out).toBe(0);
      expect(run.out).toContain('FONDS: 1 of 1 objects emptied and restarted');
      expect(run.out).not.toContain('answered 401');
      expect(await holds(book), 'asked of the book: empty').toStrictEqual({ claims: 0, fund: 0 });
    },
    LIMIT,
  );

  it(
    'a wrong door key, a key that reaches two accounts or a missing book stop the run before anything is emptied',
    async () => {
      const book = worker({ cle: CLE });
      await openClaim(book, 'ord-test-1');
      const id = await bookId(book);
      const stand = await standIn(book, async () => [id]);
      const url = (await book.mf.ready).toString().replace(/\/$/, '');
      const env = { CLOUDFLARE_API_TOKEN: 'test-cf-token', CF_API_BASE: stand.url, WORKER_SCRIPT: 'protection-service', CLASSES: '{"FONDS":"FondsDO"}', BASE: url };

      const wrongKey = await drive('effacer', { ...env, CLE: OTHER, ATTENTE_PORTE_MS: '0' });
      expect(wrongKey.code).toBe(1);
      expect(wrongKey.out).toContain('the door still answers 401');

      stand.accounts = 2;
      const twoAccounts = await drive('effacer', { ...env, CLE });
      expect(twoAccounts.code).toBe(1);
      expect(twoAccounts.out).toContain('more than one Cloudflare account');
      stand.accounts = 1;

      const missing = await drive('effacer', { ...env, CLE, WORKER_SCRIPT: 'autre-service' });
      expect(missing.code).toBe(1);
      expect(missing.out).toContain('was found 0 times');

      const unconfigured = await drive('effacer', { ...env, CLE: '' });
      expect(unconfigured.code).toBe(1);
      expect((await holds(book)).claims, 'nothing was emptied').toBe(1);
    },
    LIMIT,
  );
});
