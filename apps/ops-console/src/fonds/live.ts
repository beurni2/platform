/*
 * OPS NE MODIFIE JAMAIS LE REGISTRE. Aucun humain ne « corrige » l'argent.
 * Chaque action est une commande permissionnée, événementielle et auditée.
 */

/**
 * Desk 1 live surface (FONDS-2) — the key door, then the book with the three
 * RECORDING actions (founder ruling 2026-08-06: the money moves offline; the
 * software records):
 *   · ouvrir une réclamation (fault, amount, evidence — Séra fault excluded
 *     BY DESIGN: Desk 2 routes it to the custody instrument, not the fund);
 *   · avancer l'état (opened → under_review → resolved, resolved only with
 *     the offline payment's reference);
 *   · déclarer le solde (the dated figure, appended to history).
 *
 * The key lives in a module variable for the session — never in the bundle,
 * never in storage. A 401 clears it and re-renders the door.
 */

import type { FaultClass } from '@platform/contracts';
import { t } from '../i18n';
import { HttpFondsPort } from './http';
import type { FondsData, FondsPort } from './port';
import { renderFondsView } from './view';

let sessionKey: string | null = null;

const OPEN_FAULTS: ReadonlyArray<{ value: FaultClass; key: string }> = [
  { value: 'seller', key: 'fonds.fault_seller' },
  { value: 'buyer', key: 'fonds.fault_buyer' },
  { value: 'payment_provider', key: 'fonds.fault_provider' },
  { value: 'platform_system', key: 'fonds.fault_platform' },
  { value: 'unresolved', key: 'fonds.fault_unresolved' },
];

function textInput(name: string, labelKey: string, type = 'text'): { field: HTMLElement; input: HTMLInputElement } {
  const field = document.createElement('label');
  field.className = 'fd-form-field';
  const caption = document.createElement('span');
  caption.className = 'fd-label';
  caption.textContent = t(labelKey);
  const input = document.createElement('input');
  input.className = 'fd-input';
  input.name = name;
  input.type = type;
  field.append(caption, input);
  return { field, input };
}

/**
 * A money field REFUSES what it cannot read — it never coerces (the Boutik+
 * rule). `Number('')` is 0, and a number input blanks '12 500' to '' — so a
 * 0-franc fact could land in an append-only book nobody can correct. Digits
 * only; anything else is null and the form says so.
 */
export function montantEntier(saisie: string): number | null {
  const s = saisie.trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
}

/** Read as TEXT (the browser never rewrites it), with the digit keypad. */
function moneyInput(name: string, labelKey: string): { field: HTMLElement; input: HTMLInputElement } {
  const money = textInput(name, labelKey);
  money.input.inputMode = 'numeric';
  return money;
}

function button(labelKey: string, kind: 'primary' | 'quiet'): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'submit';
  b.className = kind === 'primary' ? 'fd-btn' : 'fd-btn fd-btn--quiet';
  b.textContent = t(labelKey);
  return b;
}

function note(host: HTMLElement, key: string, isError: boolean): void {
  const p = document.createElement('p');
  p.className = isError ? 'fd-note fd-note--error' : 'fd-note';
  p.textContent = t(key);
  host.append(p);
}

/** Service refusal codes → catalog keys; unknown codes render the generic line. */
const ERROR_KEY: Record<string, string> = {
  duplicate: 'fonds.error_duplicate',
  not_forward: 'fonds.error_not_forward',
  settlement_ref_required: 'fonds.error_settlement_ref',
  close_reason_required: 'fonds.error_close_reason',
  not_a_fund_claim: 'fonds.error_sera_routing',
  zero_claim_amount: 'fonds.error_form_incomplete',
  unreachable: 'fonds.error_unreachable',
};

export function renderFondsLive(host: HTMLElement, base: string): void {
  if (sessionKey === null) {
    renderKeyDoor(host, base);
    return;
  }
  void renderBook(host, new HttpFondsPort(base, sessionKey), base);
}

function renderKeyDoor(host: HTMLElement, base: string): void {
  host.replaceChildren();
  const form = document.createElement('form');
  form.className = 'fd-door';
  const { field, input } = textInput('cle', 'fonds.door_label', 'password');
  const open = button('fonds.door_open', 'primary');
  form.append(field, open);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (value.length === 0) return;
    sessionKey = value;
    renderFondsLive(host, base);
  });
  host.append(form);
}

async function renderBook(host: HTMLElement, port: FondsPort, base: string): Promise<void> {
  host.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'fd-note';
  loading.textContent = t('fonds.loading');
  host.append(loading);

  let data;
  try {
    data = await port.load();
  } catch (err) {
    if (err instanceof Error && err.message === 'unauthorized') {
      sessionKey = null; // the door again — a wrong key never half-opens
      renderKeyDoor(host, base);
      note(host, 'fonds.error_unauthorized', true);
    } else {
      host.replaceChildren();
      note(host, 'fonds.error_unreachable', true);
      // The way out: the same book read again, with the key already given.
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'fd-btn';
      again.textContent = t('fonds.relire');
      again.addEventListener('click', () => void renderBook(host, port, base));
      host.append(again);
    }
    return;
  }

  drawBook(host, port, base, data);
}

/** The book as loaded, with its actions. Drawn again, without a reload, when
 * an older page of closed claims joins it. */
function drawBook(host: HTMLElement, port: FondsPort, base: string, data: FondsData): void {
  renderFondsView(host, data, null);

  const refresh = () => void renderBook(host, port, base);
  const feedback = document.createElement('div');
  feedback.className = 'fd-feedback';

  // « see older »: only closed claims ever wait behind it — every open claim
  // is already on this view.
  if (data.closedBefore !== null) {
    const before = data.closedBefore;
    const older = document.createElement('button');
    older.type = 'button';
    older.className = 'fd-btn fd-btn--quiet';
    older.textContent = t('fonds.closed_older');
    older.addEventListener('click', () => {
      feedback.replaceChildren();
      older.disabled = true;
      port.loadOlderClosed(before).then(
        (page) =>
          drawBook(host, port, base, {
            ...data,
            claims: [...data.claims, ...page.claims],
            unrecognizedCount: data.unrecognizedCount + page.unrecognizedCount,
            closedBefore: page.closedBefore,
          }),
        (err: unknown) => {
          if (err instanceof Error && err.message === 'unauthorized') {
            sessionKey = null; // the door again — this port holds the refused key, so nothing here may send it twice
            renderKeyDoor(host, base);
            note(host, 'fonds.error_unauthorized', true);
            return;
          }
          older.disabled = false; // a failed page leaves the button to try again
          note(feedback, 'fonds.error_unreachable', true);
        },
      );
    });
    host.append(older);
  }
  host.append(feedback);

  const act = async (result: Promise<{ ok: boolean; error?: string }>): Promise<void> => {
    feedback.replaceChildren();
    const outcome = await result;
    if (outcome.ok) {
      refresh();
      return;
    }
    if (outcome.error === 'unauthorized') {
      sessionKey = null; // the door again — this port holds the refused key, so nothing here may send it twice
      renderKeyDoor(host, base);
      note(host, 'fonds.error_unauthorized', true);
      return;
    }
    note(feedback, ERROR_KEY[outcome.error ?? ''] ?? 'fonds.error_unreachable', true);
  };

  // ── advance/close actions, per non-terminal claim ────────────────────────
  // The close exists so a claim the fund never pays (Desk 2: the buyer
  // forfeits; a Séra fault belongs to the custody instrument) leaves the
  // committed figure honestly — never via a fabricated payment reference.
  for (const claim of data.claims) {
    // CSS.escape: an orderId carrying a quote/bracket must not break the selector.
    const row = host.querySelector<HTMLElement>(`[data-order="${CSS.escape(claim.orderId)}"]`);
    if (row === null) continue;
    if (claim.state === 'opened') {
      const form = document.createElement('form');
      form.className = 'fd-advance';
      const go = button('fonds.action_review', 'quiet');
      form.append(go);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        void act(port.advance(claim.orderId, 'under_review'));
      });
      row.append(form);
    } else if (claim.state === 'under_review') {
      const form = document.createElement('form');
      form.className = 'fd-advance';
      const { field, input } = textInput('reglement', 'fonds.settlement_ref_label');
      const go = button('fonds.action_resolve', 'quiet');
      form.append(field, go);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ref = input.value.trim();
        if (ref.length === 0) {
          feedback.replaceChildren();
          note(feedback, 'fonds.error_settlement_ref', true);
          return;
        }
        void act(port.advance(claim.orderId, 'resolved', ref));
      });
      row.append(form);
    }
    if (claim.state === 'opened' || claim.state === 'under_review') {
      const close = document.createElement('form');
      close.className = 'fd-advance';
      const { field, input } = textInput('motif-classement', 'fonds.close_reason_label');
      const go = button('fonds.action_close', 'quiet');
      close.append(field, go);
      close.addEventListener('submit', (e) => {
        e.preventDefault();
        const reason = input.value.trim();
        if (reason.length === 0) {
          feedback.replaceChildren();
          note(feedback, 'fonds.error_close_reason', true);
          return;
        }
        void act(port.advance(claim.orderId, 'closed_no_payout', reason));
      });
      row.append(close);
    }
  }

  // ── ouvrir une réclamation ───────────────────────────────────────────────
  const openSection = document.createElement('section');
  openSection.className = 'fd-form-card';
  const openTitle = document.createElement('h3');
  openTitle.className = 'fd-group-title';
  openTitle.textContent = t('fonds.open_title');
  const seraNote = document.createElement('p');
  seraNote.className = 'fd-note';
  seraNote.textContent = t('fonds.sera_routing_note');
  const openForm = document.createElement('form');
  openForm.className = 'fd-form';
  const order = textInput('commande', 'fonds.open_order');
  const reason = textInput('motif', 'fonds.open_reason');
  const amount = moneyInput('montant', 'fonds.open_amount');
  const evidence = textInput('preuve', 'fonds.open_evidence');
  const faultField = document.createElement('label');
  faultField.className = 'fd-form-field';
  const faultCaption = document.createElement('span');
  faultCaption.className = 'fd-label';
  faultCaption.textContent = t('fonds.open_fault');
  const faultSelect = document.createElement('select');
  faultSelect.className = 'fd-input';
  for (const { value, key } of OPEN_FAULTS) {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = t(key);
    faultSelect.append(opt);
  }
  faultField.append(faultCaption, faultSelect);
  openForm.append(order.field, reason.field, amount.field, faultField, evidence.field, button('fonds.open_submit', 'primary'));
  openForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const amountFcfa = montantEntier(amount.input.value);
    if (
      order.input.value.trim().length === 0 ||
      reason.input.value.trim().length === 0 ||
      evidence.input.value.trim().length === 0 ||
      amountFcfa === null ||
      amountFcfa === 0 // a claim that owes nothing is closed, never opened
    ) {
      feedback.replaceChildren();
      note(feedback, 'fonds.error_form_incomplete', true);
      return;
    }
    void act(
      port.openClaim({
        orderId: order.input.value.trim(),
        reason: reason.input.value.trim(),
        faultClass: faultSelect.value as FaultClass,
        amountFcfa,
        evidenceBundleId: evidence.input.value.trim(),
      }),
    );
  });
  openSection.append(openTitle, seraNote, openForm);
  host.append(openSection);

  // ── déclarer le solde ────────────────────────────────────────────────────
  const declSection = document.createElement('section');
  declSection.className = 'fd-form-card';
  const declTitle = document.createElement('h3');
  declTitle.className = 'fd-group-title';
  declTitle.textContent = t('fonds.declare_title');
  const declForm = document.createElement('form');
  declForm.className = 'fd-form';
  const balance = moneyInput('solde', 'fonds.declare_balance');
  const opening = moneyInput('capital', 'fonds.declare_opening');
  // Minted at RENDER, not on submit: a double-tap or a retry after a timeout
  // replays the SAME command and the book appends once (verifier r1, note 6).
  const declCommandId = crypto.randomUUID();
  declForm.append(balance.field, opening.field, button('fonds.declare_submit', 'primary'));
  declForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const balanceFcfa = montantEntier(balance.input.value);
    if (balanceFcfa === null) {
      feedback.replaceChildren();
      note(feedback, 'fonds.error_form_incomplete', true);
      return;
    }
    const openingRaw = opening.input.value.trim();
    // Optional (first time only): empty means « not declared », never 0.
    const openingFcfa = openingRaw.length === 0 ? undefined : montantEntier(openingRaw);
    if (openingFcfa === null) {
      feedback.replaceChildren();
      note(feedback, 'fonds.error_form_incomplete', true);
      return;
    }
    void act(
      port.declare({
        balanceFcfa,
        ...(openingFcfa !== undefined ? { openingFundCapitalFcfa: openingFcfa } : {}),
        commandId: declCommandId,
      }),
    );
  });
  declSection.append(declTitle, declForm);
  host.append(declSection);
}
