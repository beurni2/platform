import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Miniflare } from 'miniflare';
import { afterAll, describe, expect, it } from 'vitest';
import { FONDS_BOOK_NAME } from '../worker/fund-do.js';

/**
 * The fresh start is over (founder's card 2026-12-13, « Yes, remove them »):
 * the erase door, its run and its driver are gone. Asked of the REAL bundle
 * under workerd: even with the old one-run key set on the Worker, the door's
 * address answers exactly what an address that never existed answers, and the
 * book keeps what it holds. The book's object is also asked directly at the
 * path the door used inside it, beside a path that never existed, so the
 * object's own handler is proven gone, not only the Worker's.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const WRANGLER_TOML = join(HERE, '..', 'wrangler.toml');
const COMPATIBILITY_DATE = /^compatibility_date = "([^"]+)"$/m.exec(readFileSync(WRANGLER_TOML, 'utf8'))?.[1];
if (COMPATIBILITY_DATE === undefined) throw new Error('wrangler.toml names no compatibility_date');
const LIMIT = 60_000;
const OPS_KEY = 'test-cle-fonds-0001';
const OLD_KEY = 'test-cle-remise-0002';
const RESTORE_KEY = 'test-cle-restauration-0003';
const ACTIONS = ['effacer', 'redemarrer', 'lire'] as const;

const { unstable_readConfig } = await import('wrangler');
const config = unstable_readConfig({ config: WRANGLER_TOML });
const SQLITE_CLASSES = new Set((config.migrations ?? []).flatMap((m) => m.new_sqlite_classes ?? []));

const mf = new Miniflare({
  modules: true,
  scriptPath: 'dist/worker/worker.mjs',
  compatibilityDate: COMPATIBILITY_DATE,
  durableObjects: Object.fromEntries(
    config.durable_objects.bindings.map((b) => [b.name, { className: b.class_name, useSQLite: SQLITE_CLASSES.has(b.class_name) }]),
  ),
  durableObjectsPersist: mkdtempSync(join(tmpdir(), 'fonds-retiree-')),
  bindings: { PROTECTION_OPS_SECRET: OPS_KEY, RESTAURATION_CLE: RESTORE_KEY, REMISE_A_ZERO_CLE: OLD_KEY },
});
afterAll(() => mf.dispose(), LIMIT);

async function ask(path: string, key: string, body?: unknown): Promise<{ status: number; text: string }> {
  const res = await mf.dispatchFetch(`http://fonds.local${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  return { status: res.status, text: await res.text() };
}

async function inside(path: string): Promise<{ status: number; text: string }> {
  const ns = await mf.getDurableObjectNamespace('FONDS');
  const res = await ns.get(ns.idFromName(FONDS_BOOK_NAME)).fetch(`https://remise${path}`, { method: 'POST' });
  return { status: res.status, text: await res.text() };
}

async function claims(): Promise<number> {
  const res = await mf.dispatchFetch('http://fonds.local/claims', { headers: { Authorization: `Bearer ${OPS_KEY}` } });
  expect(res.status).toBe(200);
  return ((await res.json()) as { claims: unknown[] }).claims.length;
}

describe('the fresh-start door is gone', () => {
  it(
    'with the old key still set, its address answers as an address that never existed, and the book keeps its claim',
    async () => {
      await mf.ready;
      const r = await mf.dispatchFetch('http://fonds.local/claims', {
        method: 'POST',
        headers: { Authorization: `Bearer ${OPS_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: 'ord-retiree-1', reason: 'test', faultClass: 'buyer', amountFcfa: 1500, evidenceBundleId: 'test' }),
      });
      expect(r.status).toBe(201);
      const ns = await mf.getDurableObjectNamespace('FONDS');
      const id = ns.idFromName(FONDS_BOOK_NAME).toString();

      for (const [name, key] of [['the old key', OLD_KEY], ['the fund key', OPS_KEY], ['the restore key', RESTORE_KEY]] as const) {
        for (const action of ACTIONS) {
          const body = { classe: 'FONDS', id, action };
          expect(await ask('/ops/remise-a-zero', key, body), `${action} with ${name}`).toStrictEqual(
            await ask('/ops/porte-qui-n-a-jamais-existe', key, body),
          );
          expect(await ask(`/__remise-a-zero/${action}`, key), `/__remise-a-zero/${action} with ${name}`).toStrictEqual(
            await ask(`/__porte-qui-n-a-jamais-existe/${action}`, key),
          );
        }
      }
      for (const action of ACTIONS) {
        expect(await inside(`/__remise-a-zero/${action}`), `inside the book: ${action}`).toStrictEqual(
          await inside(`/__porte-qui-n-a-jamais-existe/${action}`),
        );
      }
      expect(await claims(), 'the book still holds its claim').toBe(1);
    },
    LIMIT,
  );

  it('its run and its driver are gone from the repository', () => {
    expect(existsSync(join(ROOT, '.github', 'workflows', 'remise-a-zero.yml'))).toBe(false);
    expect(existsSync(join(ROOT, 'scripts', 'remise-a-zero.mjs'))).toBe(false);
  });
});
