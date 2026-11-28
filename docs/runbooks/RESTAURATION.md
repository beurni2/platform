# Rewinding the fund book to an earlier moment

This page says how to bring the fund book back to how it was at an earlier moment, using Cloudflare's own 30-day restore. Read it before you need it, and read it whole.

**The one rule first.** A rewind is for a disaster that damaged the whole book: a bad release or a bug that wrote wrong records into it. It is never a way to change or undo one claim or one payment. « Ops never edits the ledger » still stands for every single record: a wrong claim is answered by a new step on that claim, never by a rewind. Each run needs your tap to approve it, and it leaves its record twice: in that GitHub run, and in the service's own log line (which names the kind of book and the action, never the book's name).

**What a rewind forgets.** Everything the book wrote after the moment you pick is forgotten: claims opened, claim steps, fund declarations, journal rows, and the list of console commands already done. That includes payments you recorded after that moment, even ones the provider had confirmed. Your own payment records (the provider's statements, the references and declarations you keep) show what was forgotten; you record each of those again, as new steps, after the rewind. A rewind can be undone (step 3 below).

**One book at a time.** A run acts on one book only. Today there is one: the fund book, **classe** `FONDS`, **nom** `fonds-de-protection`.

---

## Trigger

The fund book holds records that a bad release or a bug wrote, and those records cannot be answered one by one with new steps.

## Owner

The founder. Nobody else approves a run.

## Before the first real run

- **This release must be live.** The workflow talks to the restore door of the live service. If the live service is older than this release, the run waits 90 seconds for the door, then stops and says « Is this release deployed? Nothing was changed. »
- **The practice run comes first.** See « The practice run » below.

## Step by step: the « restauration » workflow

On GitHub, open **Actions → restauration → Run workflow**, on the branch **main**. Every run waits for your approval before anything changes, like a release.

### 1. Look first: `regarder`

Run it with **classe** `FONDS`, **nom** `fonds-de-protection`, **action** `regarder`.

- With **instant** empty, it prints **maintenant**: the bookmark of the book as it is now. Write it down: it is your way back to today.
- With **instant** set to a moment in UTC (for example `2026-11-28T09:30:00Z`), it also prints **aInstant**: the bookmark of the book at about that moment. The moment must be within the last 30 days, and not in the future.

`regarder` changes nothing. A bookmark looks like `0000007b-0000b26e-00001538-0c3e87bb37b3db5cc52eedb93cd3b96b`.

### 2. Rewind: `restaurer`

Run it with **action** `restaurer` and **marque** set to the bookmark `regarder` gave you (an **aInstant**). The run then:

1. prints **maintenant**: the book just before this run. If the run stops half way, it is how you cancel;
2. asks Cloudflare to bring the book back to that bookmark at its next restart, and prints **retour**: the bookmark that undoes this rewind. Write it down;
3. restarts the book, so the rewind happens now;
4. reads the book's bookmark again and prints it.

### 3. Undo a rewind

Run **action** `restaurer` again with **marque** set to the **retour** from step 2. The book comes back to how it was just before the rewind.

### 4. Afterwards

Open the fund desk and check the claims and the fund are what you expect for that moment. Then record again, as new steps, each payment your own records show after it.

## When a run stops half way

**The rewind is asked for, but the book did not restart.** The run says so in red and prints the **retour**. The rewind is waiting: it will happen at the book's next restart, whenever that is (a release, or Cloudflare putting the book to sleep and waking it). That next restart can also be this run's own last step: taking the key off makes a new version of the service, and like a release, a new version can restart the book. Do not leave it waiting. Either:

- run **action** `redemarrer` to make it happen now, or
- run **action** `restaurer` with **marque** set to that **retour**, to cancel it.

While a run is going on, do not use the fund desk: a record written between the request and the restart is forgotten by the rewind (the **retour** still brings it back).

**The answer to the rewind was lost, or came back without an undo bookmark.** The run says « The rewind may be set » or « The rewind is set but no undo bookmark came back », and it did not restart the book. Run **action** `restaurer` with **marque** set to the **maintenant** it printed first: the book comes back to just before that run. That cancel brings the book back to that bookmark, so anything it wrote since is forgotten: record it again as new steps.

**Never press « Re-run » on a `restaurer` run.** It sends the same old marque again and would rewind again, forgetting everything written since the first rewind. The workflow refuses it (« start a new run »): start a new run instead.

**The door never opened.** The run says « the door still refuses this run's key » or names the door's answer, and adds « Nothing was changed. »

## The key: one run only

The door has its own key, `RESTAURATION_CLE`. The fund key never opens it, and it never opens the book. Each run makes a fresh key, writes it on the service, uses it, and **always** deletes it at the end, then checks the service's list of keys no longer holds it. If that check fails, the run is red and tells you to delete `RESTAURATION_CLE` by hand: Cloudflare dashboard → **Workers & Pages** → `protection-service` → **Settings** → **Variables and Secrets**.

If a run is ever cut off between putting the key and taking it off, run **action** `regarder` once. Its last step takes the key off only if that run gets past the guard and the input check and ends with « RESTAURATION_CLE is not on the Worker: the door is shut. », and never while a rolled-back version is live. Otherwise remove the key by hand, at the path above.

There is no second key for this door (no `RESTAURATION_CLE_NEXT`): a key that lives for one run is never changed, so a second one would only be a door someone could leave open.

## Runs and the rollback workflow

Writing the key and deleting it each make a new version of the live service, with the same code. So right after a run, « the version before the current one » in the **rollback** workflow is this run's version that still holds the key, not the previous release. When you roll back after a run, always give the rollback the **version id** of the release you want (the rollback page, `ROLLBACK.md`, says how to list them). If a rollback did land on such a version, remove the key by hand: Cloudflare dashboard → **Workers & Pages** → `protection-service` → **Settings** → **Variables and Secrets**.

When both are needed, roll back the bad release first so it stops writing, then release the fix from main, then rewind. While a rolled-back version is live, a run can neither put nor take off its key: Cloudflare refuses to change a key then, and the run stops with « The key could not be put ». Never release the bad version again just to get the key on.

## A run on your own computer cannot rewind

Cloudflare's restore does not exist in local development. There, `regarder` answers the bookmark `00000000-00000000-00000000-00000000000000000000000000000000`, and an **instant** or a `restaurer` answers 501 `restauration_indisponible`. Only a run on Cloudflare can rewind.

## The practice run: « restauration-exercice »

« A backup never restored in a drill does not count. » This is the one practice for all four apps: each of them rewinds its books with the same Cloudflare restore, through the same kind of door, so one practice on a copy proves the road for all of them. On a real service, `regarder` is always the safe first step.

**Actions → restauration-exercice → Run workflow**, on **main**, then approve it. Nothing to choose. It:

1. builds this release exactly as **protection-deploy** does, and uploads that same build under another name, `protection-service-exercice`: a copy with its own empty book. The real `protection-service`, its keys and its book are never touched;
2. writes two keys made in this run on the copy, then opens claim A, keeps a bookmark, opens claim B, rewinds to the bookmark and sees only A, undoes the rewind and sees A and B again, and reads the bookmark of a minute ago. One green line per step;
3. **always** deletes the copy, and is green only once Cloudflare no longer knows it.

If it says a copy already exists, nothing was uploaded, and the same run's last step deletes that copy: once that step is green, run it again. Delete it by hand only if the last step says the copy is still there: Cloudflare dashboard → **Workers & Pages** → `protection-service-exercice` → **Settings** → **Delete**. Then write the date and the result in the journal.

---

## Version

| Version | Date | What changed |
|---|---|---|
| 1 | 2026-11-28 | First version: the fund book, the restore door with its one-run key, the « restauration » workflow, the practice run on a copy. |
