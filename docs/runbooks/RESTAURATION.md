# Rewinding the fund book to an earlier moment

This page says how to bring the fund book back to how it was at an earlier moment, using Cloudflare's own 30-day restore. Read it before you need it, and read it whole.

**The one rule first.** A rewind is for a disaster that damaged the whole book: a bad release or a bug that wrote wrong records into it. It is never a way to change or undo one claim or one payment. « Ops never edits the ledger » still stands for every single record: a wrong claim is answered by a new step on that claim, never by a rewind. Each run needs your tap to approve it, and it leaves its record twice: in that GitHub run and its summary, and in the service's own log line. Both name the book by its fingerprint, never by its name (see « Was this book rewound? » below).

**What a rewind forgets, and what it does not.** Everything the book wrote after the moment you pick is forgotten: claims opened, the steps of each claim with the payout references you recorded on them, fund declarations, journal rows, and the list of console commands already done. A payout you made after that moment is still made: the money has left. Only the book no longer knows it, so that claim shows as unpaid again. Nothing writes any of it back by itself: you do, by hand, from the note you take before the rewind (step 2 below). Buyer refunds never wait on the fund, so a forgotten claim holds up no buyer. A rewind can be undone (step 3 below).

**One book, one object per run.** A run acts on one object of one book, never a list. Today there is one: the fund book, **classe** `FONDS`, **nom** `fonds-de-protection`.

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

- It prints the book's **empreinte**, its fingerprint (see « Was this book rewound? » below).
- With **instant** empty, it prints **maintenant**: the bookmark of the book as it is now. Write it down: it is your way back to today.
- With **instant** set to a moment in UTC (for example `2026-11-28T09:30:00Z`), it also prints **aInstant**: the bookmark of the book at about that moment. The moment must be within the last 30 days, and not in the future.

`regarder` changes no data. Like every run, though, it puts its key on the service and takes it off, and each makes a new version of the service, which can restart the book: while a rewind is waiting (« When a run stops half way »), a `regarder` run can make it happen. A bookmark looks like `0000007b-0000b26e-00001538-0c3e87bb37b3db5cc52eedb93cd3b96b`.

### 2. Rewind: `restaurer`

**First, write down the whole fund desk.** Open the fund desk and note every open claim, then the closed ones page by page: for each, its state and its payout reference. Note the fund figure and its date. Keep this note with your own payout records, and with the payment provider's record wherever a payout went through one. After the rewind, this note is how you know what to record again.

Then run it with **action** `restaurer` and **marque** set to the bookmark `regarder` gave you (an **aInstant**). The run then:

1. prints the book's **empreinte**, and **maintenant**: the book just before this run. If the run stops half way, it is how you cancel;
2. asks Cloudflare to bring the book back to that bookmark at its next restart, and prints **retour**: the bookmark that undoes this rewind. Write it down;
3. restarts the book, so the rewind happens now. The door's answer, that the book restarted, is what confirms it;
4. reads the book's bookmark again, as a second look. If it moved, the run prints it as **maintenant (after the rewind)** and is green. If it did not move, the run is red with « Rewind still waiting » (see « When a run stops half way »). A moved bookmark is only a second look, not proof.

The run's summary keeps the fingerprint and every bookmark it printed.

### 3. Undo a rewind

Run **action** `restaurer` again with **marque** set to the **retour** from step 2. The book comes back to how it was just before the rewind.

### 4. Afterwards

Open the fund desk and compare it, claim by claim, with the note you wrote before step 2. Whatever is missing, record again as new steps: a missing claim, a missing step, a payout reference, a fund declaration. They carry today's date, not the date they first had.

Before you pay any claim the desk shows as unpaid, check your own payout records first. A payout you made after the moment you rewound to shows as unpaid again: checking first is what keeps it from being paid twice.

## Was this book rewound?

Every run prints the book's fingerprint, its **empreinte**: 64 letters and digits, worked out from the kind of book and its name. It never shows the name. The fund book's name never changes, so its fingerprint never changes either.

1. Run **action** `regarder` (it changes no data) and read the **empreinte** in its summary.
2. On GitHub, open **Actions → restauration**, and open the summary of each past `restaurer` run. A run whose summary holds the same **empreinte** acted on this book. A **retour** line means the rewind was set; a **maintenant (after the rewind)** line means it happened. A summary with the **empreinte** and no **retour** line is not enough on its own: a run refused before it acted looks the same as one whose answer was lost. Open that run's log. If it ended red with « The rewind may be set » or « The rewind is set but no undo bookmark came back », count the rewind as set, unless a later run cancelled it.

A run's summary is kept only as long as GitHub keeps the run (this repository's retention setting). So a fingerprint found in no summary only tells you that no run inside that time acted on this book. Runs made before the service had fingerprints print none, so they cannot be found this way.

## How long a run takes

Once the door is asked, `regarder` and `redemarrer` take at most about 2½ minutes, and `restaurer` about 4 minutes. That is the door's wait (90 seconds, plus one last try of up to 30 seconds and 5 seconds of pause), up to 30 seconds for each call, and for `restaurer` up to about a minute more to read the book after its restart. The install, putting and taking off the key, and your approval come on top, and have no set limit.

## When a run stops half way

**The rewind is asked for, but the book did not restart.** The run says so in red and prints the **retour**: either « The rewind is scheduled but the book did not restart », or, when the restart was asked for but the book still reads the bookmark of just before, « Rewind still waiting ». The rewind is waiting: it will happen at the book's next restart, whenever that is (a release, or Cloudflare putting the book to sleep and waking it). That next restart can also be this run's own last step: taking the key off makes a new version of the service, and like a release, a new version can restart the book. Do not leave it waiting. Either:

- run **action** `redemarrer` to make it happen now, or
- run **action** `restaurer` with **marque** set to that **retour**, to cancel it.

While a run is going on, do not use the fund desk: a record written between the request and the restart is forgotten by the rewind (the **retour** still brings it back).

**The answer to the rewind was lost, or came back without an undo bookmark.** The run says « The rewind may be set » or « The rewind is set but no undo bookmark came back », and it did not restart the book. Run **action** `restaurer` with **marque** set to the **maintenant** it printed first: the book comes back to just before that run. That cancel brings the book back to that bookmark, so anything it wrote since is forgotten: compare the desk with your note and record it again as new steps.

**A `redemarrer` answers 503 `redemarrage_non_confirme`.** The door asked the book to restart but could not confirm it did. A rewind that is set happens at the book's next start, whatever causes it. Run **action** `regarder` to see whether its bookmark has moved. If it has not, the rewind is still waiting: do one of the two things above. If it has, that is only a second look, not proof: only the door's answer to a restart confirms one, so run `redemarrer` again and read its answer.

**The run warns « No fingerprint ».** The live service is from before fingerprints. The act goes on, but this run cannot be found by its fingerprint later: write down its date and what it did.

**Never press « Re-run » on a `restaurer` run.** It sends the same old marque again and would rewind again, forgetting everything written since the first rewind. The workflow refuses it (« start a new run »): start a new run instead.

**The door never opened.** The run says « the door still refuses this run's key » or names the door's answer, and adds « Nothing was changed. »

## The key: one run only

The door has its own key, `RESTAURATION_CLE`. The fund key never opens it, and it never opens the book. Each run makes a fresh key, writes it on the service, uses it, and **always** deletes it at the end, then checks the service's list of keys no longer holds it. If that check fails, the run is red and tells you to delete `RESTAURATION_CLE` by hand: Cloudflare dashboard → **Workers & Pages** → `protection-service` → **Settings** → **Variables and Secrets**.

If a run is ever cut off between putting the key and taking it off, run **action** `regarder` once. Its last step takes the key off only if that run gets past the guard and the input check and ends with « RESTAURATION_CLE is not on the Worker: the door is shut. », and never while a rolled-back version is live. Otherwise remove the key by hand, at the path above.

**Every release and every rollback looks for the key.** At its end, whatever happened before, each **protection-deploy** run and each **rollback** run reads the names of the keys on the versions of the service that are live, the ones that answer now (never their values). After a rollback that is an older version than the latest upload, and it is the one that counts. If `RESTAURATION_CLE` is there, the run is red: « Rewind key still on this service », with where to remove it. If the list cannot be read, the run warns « Rewind key not checked »: look by hand at the same place. Neither run ever takes the key off: only a rewind run's own last step, or your hand, does. If a rewind run is going on at that same moment, the key is there on purpose: let that run end, then look again by hand.

There is no second key for this door (no `RESTAURATION_CLE_NEXT`): a key that lives for one run is never changed, so a second one would only be a door someone could leave open.

## Runs and the rollback workflow

Writing the key and deleting it each make a new version of the live service, with the same code. So right after a run, « the version before the current one » in the **rollback** workflow is this run's version that still holds the key, not the previous release. When you roll back after a run, always give the rollback the **version id** of the release you want (the rollback page, `ROLLBACK.md`, says how to list them). If a rollback did land on such a version, that rollback run turns red with « Rewind key still on this service »: remove the key by hand, Cloudflare dashboard → **Workers & Pages** → `protection-service` → **Settings** → **Variables and Secrets**.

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
| 2 | 2026-12-03 | The book's fingerprint in every run, its summary and the service's log line, and how to answer « was this book rewound? »; the whole fund desk written down before a rewind and compared after it; a restart that is confirmed, or said as not; how long a run takes; every release and rollback looks for a left-behind rewind key. |
