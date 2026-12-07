import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Miniflare } from 'miniflare';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FONDS_BOOK_NAME } from '../worker/fund-do.js';

/**
 * ═══ NO CACHE KEEPS AN ANSWER OF THE FUND BOOK — THE REAL WORKER, EVERY DOOR ═══
 *
 * Every answer but GET /health is private (the book, a refusal, the preflight,
 * the restore door): it carries `Cache-Control: private, no-store`, so a
 * browser, a proxy or a phone's own cache keeps none of it. The walk takes
 * every path the Worker's route list names, the advance route, the restore
 * prefix and one path it does not name, with and without each page query, by
 * every method it answers, with no key, a wrong key and each real key, and
 * reads the header on whatever comes back. Then the answers that carry the
 * book itself, each asked for its status first so a refusal cannot stand in
 * for them. The liveness probe is left as it was.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = 'dist/worker/worker.mjs';
const COMPATIBILITY_DATE = /^compatibility_date = "([^"]+)"$/m.exec(readFileSync(join(HERE, '..', 'wrangler.toml'), 'utf8'))?.[1];
const BASE = 'http://fonds.local';
const OPS = 'test-fonds-ne-pas-garder-0001';
const OPS_NEXT = 'test-fonds-ne-pas-garder-suivante-0002';
const CLE = 'test-restauration-ne-pas-garder-0003';
const AUTRE = 'test-autre-ne-pas-garder-0004';
const CONSOLE = 'http://console.test';
const PRIVE = 'private, no-store';

// The Worker's own route list, read from its source, so a door added there is walked here.
const index = readFileSync(join(HERE, '..', 'worker', 'index.ts'), 'utf8');
const debut = index.indexOf('const ROUTES: ReadonlySet<string> = new Set([');
const ROUTES = [...index.slice(debut, index.indexOf(']', debut)).matchAll(/'([^']*)'/g)].map((m) => m[1] as string);
const CHEMINS = [
  ...ROUTES,
  '/claims/ord-npg-1/advance',
  '/claims?part=open',
  '/claims?part=closed&limit=5',
  '/claims?part=closed&limit=0',
  '/journal?limit=5',
  '/x/__restauration/regarder',
  '/pas-une-route',
];

let mf: Miniflare;
let dir: string;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'fonds-ne-pas-garder-'));
  mf = new Miniflare({
    modules: true,
    scriptPath: SCRIPT,
    compatibilityDate: COMPATIBILITY_DATE,
    durableObjects: { FONDS: { className: 'FondsDO', useSQLite: true } },
    durableObjectsPersist: dir,
    bindings: { PROTECTION_OPS_SECRET: OPS, PROTECTION_OPS_SECRET_NEXT: OPS_NEXT, RESTAURATION_CLE: CLE, PROTECTION_CONSOLE_ORIGIN: CONSOLE },
  });
  await mf.ready;
});

afterAll(async () => {
  await mf?.dispose();
  rmSync(dir, { recursive: true, force: true });
});

async function entete(path: string, method: string, opts: { key?: string; body?: unknown; origin?: string } = {}): Promise<{ status: number; cache: string | null }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.key !== undefined) headers['Authorization'] = `Bearer ${opts.key}`;
  if (opts.origin !== undefined) headers['Origin'] = opts.origin;
  if (method === 'OPTIONS') headers['Access-Control-Request-Method'] = 'POST';
  const res = await mf.dispatchFetch(`${BASE}${path}`, {
    method,
    headers,
    ...(method === 'POST' || method === 'PUT' ? { body: JSON.stringify(opts.body ?? {}) } : {}),
  });
  await res.arrayBuffer();
  return { status: res.status, cache: res.headers.get('Cache-Control') };
}

describe('every answer of the fund book but GET /health says « do not keep »', () => {
  it('every path on the route list and around it, by every method, with no key, a wrong key and each real key, and the preflight', async () => {
    expect(ROUTES).toEqual(expect.arrayContaining(['/health', '/claims', '/fund', '/journal', '/ops/restauration']));
    const manquants: string[] = [];
    let lus = 0;
    for (const path of CHEMINS) {
      for (const method of ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']) {
        for (const key of [undefined, AUTRE, OPS, OPS_NEXT, CLE]) {
          if (method === 'GET' && path === '/health') continue;
          const r = await entete(path, method, { key });
          lus += 1;
          if (r.cache !== PRIVE) manquants.push(`${method} ${path} ${key === undefined ? 'no key' : key} (${r.status}) -> ${r.cache}`);
        }
      }
      for (const origin of [CONSOLE, 'http://ailleurs.test']) {
        const r = await entete(path, 'OPTIONS', { origin });
        lus += 1;
        if (r.cache !== PRIVE) manquants.push(`OPTIONS ${path} ${origin} (${r.status}) -> ${r.cache}`);
      }
    }
    expect(manquants).toEqual([]);
    expect(lus).toBeGreaterThan(230);
  }, 120_000);

  it('the answers that carry the book: a claim opened and moved on, the reads, a declaration, the restore door’s look', async () => {
    const claim = { orderId: 'ord-npg-2', reason: 'jamais prete', faultClass: 'seller', amountFcfa: 4_000, evidenceBundleId: 'evb-npg-2' };
    expect(await entete('/claims', 'POST', { key: OPS, body: claim })).toEqual({ status: 201, cache: PRIVE });
    expect(await entete('/claims/ord-npg-2/advance', 'POST', { key: OPS_NEXT, body: { to: 'under_review' } })).toEqual({ status: 200, cache: PRIVE });
    expect(await entete('/fund', 'PUT', { key: OPS, body: { commandId: 'decl-npg-1', balanceFcfa: 50_000 } })).toEqual({ status: 201, cache: PRIVE });
    for (const path of ['/claims', '/claims?part=open', '/claims?part=closed&limit=5', '/fund', '/journal', '/journal?limit=5']) {
      expect(await entete(path, 'GET', { key: OPS }), path).toEqual({ status: 200, cache: PRIVE });
    }
    expect(await entete('/ops/restauration', 'POST', { key: CLE, body: { classe: 'FONDS', nom: FONDS_BOOK_NAME, action: 'regarder' } })).toEqual({ status: 200, cache: PRIVE });
  }, 60_000);

  it('the liveness probe is left as it was', async () => {
    expect(await entete('/health', 'GET')).toEqual({ status: 200, cache: null });
  }, 60_000);

  it('any other method on /health is not the liveness probe: its answer says « do not keep »', async () => {
    for (const method of ['HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']) {
      expect(await entete('/health', method), method).toEqual({ status: 401, cache: PRIVE });
    }
    expect(await entete('/health', 'POST', { key: OPS }), 'POST with the fund key').toEqual({ status: 404, cache: PRIVE });
    expect((await entete('/health', 'OPTIONS', { origin: CONSOLE })).cache).toBe(PRIVE);
  }, 60_000);
});
