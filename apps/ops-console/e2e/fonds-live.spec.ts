import { expect, test, type APIRequestContext, type Page, type Route } from '@playwright/test';
import { money } from '@platform/ui-tokens';

/**
 * THE LIVE FUND DESK, WALKED (CLAUDE.md §6bis, the screen is driven). The
 * console built against the REAL protection-service bundle on workerd
 * (playwright.config.ts: 4275 → 4276); nothing in between is stubbed. The
 * founder types his key at the door, the money fields refuse what is not
 * digits, a claim opens and joins the list, and he can take it to its next
 * step. Every outcome is asked of the service's own reads. The same port also
 * answers the previous-release key with the previous release itself (frozen at
 * main ae0b76e), so the desk is walked against the service it may meet after a
 * rollback or a deploy out of order.
 *
 * Bound: this walk claims nothing about appearance — no layout, colour or
 * spacing. Those stay with the token, contrast and anatomy checks.
 *
 * When the book fails (the last three walks), only the network edge is
 * touched, in two ways and no other: a read is cut before it reaches the
 * service (the registre does not answer), or a GET read sent with a key the
 * service no longer takes has its Authorization header swapped for the walk
 * key, so the book opens as if that key still held when it was read. Nothing
 * here ever answers on the service's behalf: every answer the walk asserts,
 * every 401 included, is the real service's own.
 */

test.use({ baseURL: 'http://127.0.0.1:4275' });

const SERVICE = 'http://127.0.0.1:4276';
// The test key the walk's service is started with (services/protection-service/test/serve-for-console-walk.mjs).
const WALK_KEY = 'test-fonds-walk-key-0001';
// The key the same port answers with the PREVIOUS release of the service (frozen at main ae0b76e).
const PREVIOUS_KEY = 'test-fonds-walk-key-prev';
const INCOMPLETE = 'Il manque une information — vérifier chaque champ.';

function fcfa(amount: number): string {
  const digits = String(amount);
  let grouped = '';
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 === 0) grouped += money.groupSeparator;
    grouped += digits[i];
  }
  return grouped + money.currencySuffix;
}

async function ledger<T>(request: APIRequestContext, path: string): Promise<T> {
  const res = await request.get(`${SERVICE}${path}`, { headers: { Authorization: `Bearer ${WALK_KEY}` } });
  expect(res.status()).toBe(200);
  return (await res.json()) as T;
}

type LedgerClaims = { claims: Array<{ claim: { orderId: string; amount: number; state: string } }> };
type LedgerFund = { declarationCount: number; declaration: { balanceFcfa: number } | null };

/** A refusal is seen fresh each time: clear the last note before the next try. */
async function clearFeedback(page: Page): Promise<void> {
  await page.evaluate(() => document.querySelector('.fd-feedback')?.replaceChildren());
}

test('the founder opens the book, money fields take digits only, a claim opens, joins the list and moves on', async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  const writes: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith(SERVICE) && r.method() !== 'GET' && r.method() !== 'OPTIONS') {
      writes.push(`${r.method()} ${new URL(r.url()).pathname}`);
    }
  });

  await page.goto('/#/fonds-de-protection');
  await page.locator('input[name="cle"]').fill(WALK_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();

  // ── open a claim: the amount refuses what is not digits ────────────────
  const openForm = page.locator('form.fd-form', { has: page.locator('input[name="montant"]') });
  await expect(openForm).toBeVisible();
  await openForm.locator('input[name="commande"]').fill('order-walk-001');
  await openForm.locator('input[name="motif"]').fill('jamais prete — commande annulee');
  await openForm.locator('input[name="preuve"]').fill('evb-walk-001');
  await openForm.locator('select').selectOption('seller');
  const feedback = page.locator('.fd-feedback .fd-note--error');
  for (const bad of ['', '12 500', '1e4', '0', '-5', '12.5']) {
    await clearFeedback(page);
    await openForm.locator('input[name="montant"]').fill(bad);
    await openForm.getByRole('button', { name: 'Enregistrer la réclamation' }).click();
    await expect(feedback, `claim amount ${JSON.stringify(bad)} is refused`).toHaveText(INCOMPLETE);
  }
  expect(writes).toEqual([]);
  expect((await ledger<LedgerClaims>(request, '/claims')).claims).toEqual([]);

  await openForm.locator('input[name="montant"]').fill('12500');
  await openForm.getByRole('button', { name: 'Enregistrer la réclamation' }).click();

  // …and it joins the claim list, read back from the book.
  const row = page.locator('li.fd-claim[data-order="order-walk-001"]');
  await expect(row).toBeVisible();
  await expect(row).toHaveAttribute('data-state', 'opened');
  await expect(row.locator('.fd-claim-amount')).toHaveText(fcfa(12_500));
  const afterOpen = await ledger<LedgerClaims>(request, '/claims');
  expect(afterOpen.claims).toHaveLength(1);
  expect(afterOpen.claims[0]?.claim).toMatchObject({ orderId: 'order-walk-001', amount: 12_500, state: 'opened' });

  // The next step is reachable: the claim goes under review.
  await row.getByRole('button', { name: 'Passer en examen' }).click();
  await expect(page.locator('li.fd-claim[data-order="order-walk-001"]')).toHaveAttribute('data-state', 'under_review');
  expect((await ledger<LedgerClaims>(request, '/claims')).claims[0]?.claim.state).toBe('under_review');

  // ── declare the balance: both money fields refuse what is not digits ───
  const declForm = page.locator('form.fd-form', { has: page.locator('input[name="solde"]') });
  const declare = declForm.getByRole('button', { name: 'Enregistrer le solde daté' });
  for (const bad of ['', '12 500', '1e4']) {
    await clearFeedback(page);
    await declForm.locator('input[name="solde"]').fill(bad);
    await declare.click();
    await expect(feedback, `balance ${JSON.stringify(bad)} is refused`).toHaveText(INCOMPLETE);
  }
  await declForm.locator('input[name="solde"]').fill('50000');
  for (const bad of ['1e4', '12 500', '0x10']) {
    await clearFeedback(page);
    await declForm.locator('input[name="capital"]').fill(bad);
    await declare.click();
    await expect(feedback, `opening capital ${JSON.stringify(bad)} is refused`).toHaveText(INCOMPLETE);
  }
  expect((await ledger<LedgerFund>(request, '/fund')).declarationCount).toBe(0);

  await declForm.locator('input[name="capital"]').fill('50000');
  await declare.click();
  await expect(page.locator('.fd-field--balance .fd-value')).toHaveText(fcfa(50_000));
  const fund = await ledger<LedgerFund>(request, '/fund');
  expect(fund.declarationCount).toBe(1);
  expect(fund.declaration?.balanceFcfa).toBe(50_000);

  // The tree survived every tap.
  await expect(page.locator('.desk-title')).toHaveText('Fonds de protection');
  expect(pageErrors).toEqual([]);
});

test('a seller-fault claim says it does not refund the buyer, and where her refund is checked', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.goto('/#/fonds-de-protection');
  await page.locator('input[name="cle"]').fill(WALK_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();
  // order-walk-001 is the seller-fault claim the first walk opened.
  const row = page.locator('li.fd-claim[data-order="order-walk-001"]');
  await expect(row).toBeVisible();
  await expect(row.locator('.fd-claim-refund')).toHaveText(
    'Cette réclamation ne rembourse pas la cliente — vérifier son remboursement dans Commandes, sur la console Boutik+.',
  );
  await expect(page.getByText('Cliente à rembourser en premier')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

test('the desk shows every open claim, the latest closed ones and « see older »', async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

  // Seed the book through the service itself: 25 closed claims, then 2 open.
  const service = (method: 'POST' | 'PUT', path: string, data: unknown) =>
    request.fetch(`${SERVICE}${path}`, { method, headers: { Authorization: `Bearer ${WALK_KEY}` }, data });
  for (let i = 0; i < 25; i += 1) {
    const orderId = `order-page-${String(i).padStart(2, '0')}`;
    expect(
      (await service('POST', '/claims', { orderId, reason: 'colis jamais pret', faultClass: 'buyer', amountFcfa: 2_000, evidenceBundleId: `evb-${orderId}` })).status(),
    ).toBe(201);
    expect(
      (await service('POST', `/claims/${orderId}/advance`, { to: 'closed_no_payout', closedReason: 'la cliente a renonce' })).status(),
    ).toBe(200);
  }
  for (const orderId of ['order-page-open-1', 'order-page-open-2']) {
    expect(
      (await service('POST', '/claims', { orderId, reason: 'mauvaise taille', faultClass: 'seller', amountFcfa: 9_000, evidenceBundleId: `evb-${orderId}` })).status(),
    ).toBe(201);
  }
  const ledgerAll = (await ledger<LedgerClaims>(request, '/claims')).claims;
  const openInBook = ledgerAll.filter((c) => c.claim.state === 'opened' || c.claim.state === 'under_review');

  await page.goto('/#/fonds-de-protection');
  await page.locator('input[name="cle"]').fill(WALK_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();

  // Every open claim is on the first view — never behind a page.
  for (const c of openInBook) {
    await expect(page.locator(`li.fd-claim[data-order="${c.claim.orderId}"]`)).toBeVisible();
  }
  // The 20 most recently closed are shown, the 5 oldest wait behind « see older ».
  const closedRows = page.locator('li.fd-claim[data-state="closed_no_payout"]');
  await expect(closedRows).toHaveCount(20);
  await expect(page.locator('li.fd-claim[data-order="order-page-24"]')).toBeVisible();
  await expect(page.locator('li.fd-claim[data-order="order-page-04"]')).toHaveCount(0);

  const older = page.getByRole('button', { name: 'Voir les réclamations plus anciennes' });
  await older.click();
  await expect(closedRows).toHaveCount(25);
  await expect(page.locator('li.fd-claim[data-order="order-page-00"]')).toBeVisible();
  await expect(older).toHaveCount(0);
  // Open claims are still there, and still movable.
  await expect(
    page.locator('li.fd-claim[data-order="order-page-open-1"]').getByRole('button', { name: 'Passer en examen' }),
  ).toBeVisible();


  await expect(page.locator('.desk-title')).toHaveText('Fonds de protection');
  expect(pageErrors).toEqual([]);
});

test('against the previous release of the service, the desk shows every claim once and no « see older »', async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  const previous = (method: 'GET' | 'POST', path: string, data?: unknown) =>
    request.fetch(`${SERVICE}${path}`, { method, headers: { Authorization: `Bearer ${PREVIOUS_KEY}` }, ...(data !== undefined ? { data } : {}) });

  const ids = ['order-prev-1', 'order-prev-2', 'order-prev-3'];
  for (const orderId of ids) {
    expect(
      (await previous('POST', '/claims', { orderId, reason: 'mauvaise taille', faultClass: 'seller', amountFcfa: 5_000, evidenceBundleId: `evb-${orderId}` })).status(),
    ).toBe(201);
  }
  expect((await previous('POST', '/claims/order-prev-3/advance', { to: 'closed_no_payout', closedReason: 'la cliente a renonce' })).status()).toBe(200);
  // That release ignores the page parameters: both of the desk's reads get the whole list.
  const ignored = (await (await previous('GET', '/claims?part=closed&limit=20')).json()) as Record<string, unknown>;
  expect(Object.keys(ignored)).toEqual(['claims']);

  await page.goto('/#/fonds-de-protection');
  await page.locator('input[name="cle"]').fill(PREVIOUS_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();

  await expect(page.locator('li.fd-claim').first()).toBeVisible();
  for (const orderId of ids) await expect(page.locator(`li.fd-claim[data-order="${orderId}"]`)).toHaveCount(1);
  await expect(page.locator('li.fd-claim')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Voir les réclamations plus anciennes' })).toHaveCount(0);
  // An open claim keeps its one next step.
  await expect(page.locator('li.fd-claim[data-order="order-prev-1"]').getByRole('button', { name: 'Passer en examen' })).toHaveCount(1);

  await expect(page.locator('.desk-title')).toHaveText('Fonds de protection');
  expect(pageErrors).toEqual([]);
});

// A key the service does not take: it stands for a key that changed after the book was read.
const STALE_KEY = 'test-fonds-walk-key-stale';
const UNREACHABLE = 'Le registre ne répond pas — réessayer dans un moment.';
const REFUSED = 'Clé refusée — entrer la bonne clé pour ouvrir le registre.';

const seed = (request: APIRequestContext, path: string, data: unknown) =>
  request.fetch(`${SERVICE}${path}`, { method: 'POST', headers: { Authorization: `Bearer ${WALK_KEY}` }, data });

async function stateOf(request: APIRequestContext, orderId: string): Promise<string | undefined> {
  return (await ledger<LedgerClaims>(request, '/claims')).claims.find((c) => c.claim.orderId === orderId)?.claim.state;
}

/** Every request the desk sends to the service, by its key, in order. */
function keysSent(page: Page): string[] {
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith(SERVICE) && r.method() !== 'OPTIONS') sent.push(r.headers()['authorization'] ?? '');
  });
  return sent;
}

/** The founder opens another desk and comes back: the fund desk opens on the door again, and sends nothing. */
async function awayAndBackToTheDoor(page: Page, sent: string[]): Promise<void> {
  const atDoor = sent.length;
  await page.locator('button.desk-link[data-id="moderation"]').click();
  await expect(page.locator('.desk-title')).not.toHaveText('Fonds de protection');
  await page.locator('button.desk-link[data-id="fonds-de-protection"]').click();
  await expect(page.locator('.desk-title')).toHaveText('Fonds de protection');
  await expect(page.locator('input[name="cle"]')).toBeVisible();
  await expect(page.locator('.fd-claim')).toHaveCount(0);
  expect(sent.slice(atDoor)).toEqual([]);
}

/** GET reads sent with the stale key are re-keyed to the walk key, except those `keepStale` names; every write goes as sent. */
async function staleKeyReadsHold(page: Page, keepStale: (url: string) => boolean = () => false): Promise<void> {
  await page.route(`${SERVICE}/**`, (route) => {
    const req = route.request();
    if (req.method() === 'GET' && req.headers()['authorization'] === `Bearer ${STALE_KEY}` && !keepStale(req.url())) {
      return route.continue({ headers: { ...req.headers(), authorization: `Bearer ${WALK_KEY}` } });
    }
    return route.continue();
  });
}

test('a book read that fails leaves « Réessayer », and pressing it reads the book with the same key', async ({ page, request }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  expect(
    (await seed(request, '/claims', { orderId: 'order-relire-1', reason: 'mauvaise taille', faultClass: 'seller', amountFcfa: 3_000, evidenceBundleId: 'evb-relire-1' })).status(),
  ).toBe(201);
  const keys: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith(SERVICE) && r.method() !== 'OPTIONS') keys.push(r.headers()['authorization'] ?? '');
  });

  // The registre does not answer: its reads are cut before they reach it.
  const cut = (route: Route) => route.abort('connectionrefused');
  await page.route(`${SERVICE}/**`, cut);
  await page.goto('/#/fonds-de-protection');
  await page.locator('input[name="cle"]').fill(WALK_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();
  await expect(page.locator('.fd-note--error')).toHaveText(UNREACHABLE);

  // The way out is there, pressable, and reads the book again.
  const again = page.getByRole('button', { name: 'Réessayer' });
  await expect(again).toBeVisible();
  await expect(again).toBeEnabled();
  await page.unroute(`${SERVICE}/**`, cut);
  const before = keys.length;
  await again.click();
  await expect(page.locator('li.fd-claim[data-order="order-relire-1"]')).toBeVisible();
  await expect(page.locator('input[name="cle"]')).toHaveCount(0);
  // The same key, kept: no door, and every read before and after went with it.
  expect(keys.length - before).toBe(3);
  expect(keys.every((k) => k === `Bearer ${WALK_KEY}`)).toBe(true);

  await expect(page.locator('.desk-title')).toHaveText('Fonds de protection');
  expect(pageErrors).toEqual([]);
});

test('an act the service refuses with 401 brings the key door; the right key opens the book and the act goes through; the refused key is never sent again', async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  expect(
    (await seed(request, '/claims', { orderId: 'order-cle-1', reason: 'mauvaise taille', faultClass: 'seller', amountFcfa: 3_000, evidenceBundleId: 'evb-cle-1' })).status(),
  ).toBe(201);
  const writes: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith(SERVICE) && r.method() !== 'GET' && r.method() !== 'OPTIONS') writes.push(r.headers()['authorization'] ?? '');
  });
  const sent = keysSent(page);
  await staleKeyReadsHold(page);

  await page.goto('/#/fonds-de-protection');
  await page.locator('input[name="cle"]').fill(STALE_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();
  const row = page.locator('li.fd-claim[data-order="order-cle-1"]');
  await expect(row).toBeVisible();

  // The act goes with the stale key; the service refuses it itself.
  await row.getByRole('button', { name: 'Passer en examen' }).click();
  await expect(page.locator('input[name="cle"]')).toBeVisible();
  await expect(page.locator('.fd-note--error')).toHaveText(REFUSED);
  await expect(page.getByRole('button', { name: 'Passer en examen' })).toHaveCount(0);
  expect(await stateOf(request, 'order-cle-1')).toBe('opened');
  const refusedAt = sent.length;
  await awayAndBackToTheDoor(page, sent);

  // The right key opens the book, and the next step is reachable.
  await page.locator('input[name="cle"]').fill(WALK_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();
  await row.getByRole('button', { name: 'Passer en examen' }).click();
  await expect(page.locator('li.fd-claim[data-order="order-cle-1"]')).toHaveAttribute('data-state', 'under_review');
  expect(await stateOf(request, 'order-cle-1')).toBe('under_review');
  expect(writes).toEqual([`Bearer ${STALE_KEY}`, `Bearer ${WALK_KEY}`]);
  expect(sent.slice(refusedAt).filter((k) => k !== `Bearer ${WALK_KEY}`)).toEqual([]);

  await expect(page.locator('.desk-title')).toHaveText('Fonds de protection');
  expect(pageErrors).toEqual([]);
});

test('« see older » refused with 401 brings the key door; the right key opens the book and the older page; the refused key is never sent again', async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  // More closed claims than one page, so « see older » is offered.
  for (let i = 0; i < 21; i += 1) {
    const orderId = `order-vieux-${String(i).padStart(2, '0')}`;
    expect((await seed(request, '/claims', { orderId, reason: 'colis jamais pret', faultClass: 'buyer', amountFcfa: 2_000, evidenceBundleId: `evb-${orderId}` })).status()).toBe(201);
    expect((await seed(request, `/claims/${orderId}/advance`, { to: 'closed_no_payout', closedReason: 'la cliente a renonce' })).status()).toBe(200);
  }
  const olderReads: string[] = [];
  page.on('request', (r) => {
    if (r.url().startsWith(SERVICE) && r.method() === 'GET' && r.url().includes('before=')) olderReads.push(r.headers()['authorization'] ?? '');
  });
  const sent = keysSent(page);
  // The first view's reads hold; the older page goes with the stale key, as sent.
  await staleKeyReadsHold(page, (url) => url.includes('before='));

  await page.goto('/#/fonds-de-protection');
  await page.locator('input[name="cle"]').fill(STALE_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();
  const older = page.getByRole('button', { name: 'Voir les réclamations plus anciennes' });
  await older.click();
  await expect(page.locator('input[name="cle"]')).toBeVisible();
  await expect(page.locator('.fd-note--error')).toHaveText(REFUSED);
  await expect(older).toHaveCount(0);
  const refusedAt = sent.length;
  await awayAndBackToTheDoor(page, sent);

  const closedRows = page.locator('li.fd-claim[data-state="closed_no_payout"]');
  await page.locator('input[name="cle"]').fill(WALK_KEY);
  await page.getByRole('button', { name: 'Ouvrir le registre' }).click();
  await expect(closedRows).toHaveCount(20);
  await older.click();
  await expect(page.locator('li.fd-claim[data-order="order-vieux-00"]')).toBeVisible();
  expect(olderReads).toEqual([`Bearer ${STALE_KEY}`, `Bearer ${WALK_KEY}`]);
  expect(sent.slice(refusedAt).filter((k) => k !== `Bearer ${WALK_KEY}`)).toEqual([]);

  await expect(page.locator('.desk-title')).toHaveText('Fonds de protection');
  expect(pageErrors).toEqual([]);
});
