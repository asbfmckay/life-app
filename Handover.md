# Life App — Handover

**Live site:** https://life.abmco.net/ (since 9 Dec 2026; GitHub Pages custom domain, Cloudflare CNAME `life` → asbfmckay.github.io, DNS only). Before that: https://asbfmckay.github.io/life-app/ (repo actually renamed on GitHub 23 Nov 2026; the old /asm-miracle-morning/ address no longer works — reinstall the home-screen icon from the new address)
**Repo:** github.com/asbfmckay/life-app (renamed from asm-miracle-morning; GitHub Pages, served from `main`, repo root). The local folder keeps its old name `asm-miracle-morning`, which is fine.
**App name:** Life (was Miracle Morning → Miracle Life). "Miracle Morning" is still the name of the morning routine inside the app.
**API Worker:** `life-api` on your own Cloudflare account (andrew.bronnia@gmail.com, same as Folio/Brighta) → https://life-api.andrew-bronnia.workers.dev
**Spec:** "Life App — Feature Spec" (Claude Doc). Goals seeded from "Andrew's Miracle Morning — Goals, Affirmations & Visualisations".
**Local folder:** `App Projects\Life App` (renamed from Miracle Morning App, Dec 2026)

## Folder layout
```
Life App\
  Handover.md            ← this file
  new-build\             ← working copy of the latest files (also copied into the repo)
  asm-miracle-morning\   ← the GitHub repo (GitHub Desktop)
    index.html, sw.js, manifest.json, icons
    worker\worker.js, worker\wrangler.toml   ← the API Worker (deployed separately, see below)
```

## Where we are: v3.21.0 written (14 Dec 2026), Reading + Goals redesign with goal cards; waiting on Andrew to push and check.

**State (checked 7 Dec 2026):** life-api **3.12.0** is deployed; **3.13.0 written, needs `npx wrangler deploy`** (goal horizons). The app files (v3.12.0) are pushed (7 Dec 2026, 08:19). The Folio link is **working** (confirmed 7 Dec 2026, 10:02, after a fresh LINK_KEY on both sides). `new-build\` is older than the repo (v3.1) — the repo folder is the working copy now. Waiting on Andrew's testing and feedback (last checked 27 Nov 2026). Brighta status to be linked once Brighta is live.

### v3.21.0 (14 Dec 2026) — Goal cards with icons and one-tap updates (app only, not pushed yet)
- Andrew: "Should goals have the similar tile feels as the reading plan incl icons etc that can be manually updated by clicking on it" (mockups K + L on the canvas) → "Yes".
- **Year view** is now cards (`gcCard`): icon tile in the area colour, title (2 lines), bar with pace tick, pace badge + one line. Yellow button (`gAction`): **+1** (count goals, logs a `glog` v 1 today), **Read** (New Testament opens today's chapters; Subjects opens the next subject), **Plan** (no reading plan yet), **Pages** (White Book page in Reading), **Weigh** (opens Health & Fitness), **✓ Next** (ticks the next milestone), **Update** (measures and money/decimal counts, `gAmt`), **Set target**.
- **Tap a card** (or a Week tile) → quick sheet (`goalQuickSheet`): big ring + pace, log one (date + note, or an amount), next 3 milestones to tick, **icon picker** (16 icons, saved as `goal.icon`), "Open the full goal".
- Icon: `goal.icon`, else by source (nt book, subjects people, wb page, hf scale), else by area (Moral book, Family heart, Financial dollar, Health dumbbell, Care hands, Work briefcase). Week tiles show the icon too.
- Tested in a browser (phone + desktop): +1 logs, sheet opens, icon change saves. Files: index.html (APP_VERSION 3.21.0), sw.js (CACHE mm-v3-21-0). **Push the life-app repo** (includes 3.20.0).

### v3.20.0 (14 Dec 2026) — Reading and Goals redesign, batch 1 (app only, not pushed yet)
- Andrew: "OK proceed with the Life app updates! Just think the footer sections of the app can be improved. Missing the icons we used to have? Habits page should have the same card field as the Miracle morning?" (The tab bar in the real app already has its icons; only the mockups lacked them.)
- **Reading** is now today only: one card per reading (icon tile in its colour, reference, label, soft-yellow **Read** button, tick). Morning Bible, White Book, Proverb, tonight's Psalm, next subject with the boys (or today's ticked one). Then **Progress**: 4 rings (Morning Bible, Subjects, Psalms, White Book). Then **More**: 6 icon tiles (Reading plan, White Books, Ministry, Subject research, All subjects, Psalms) replacing the long page. Each tile or ring opens that section as its own page (`rdPanel`, "‹ Reading" back), built by `readingPanelHtml(sec)` from the old sections unchanged. Leaving the tab closes the sub-page. Hero line: "x of y today". Desktop: list left, rings and tiles right.
- **Goals** has a **Week | Year** switch (`gView`, default Week) and a round + to add.
  - Week: gold card with a ring (steps done / steps this week) and "N to close the week"; **Next up** = the 3 soonest open goal steps (tick here, or opens Folio for Folio steps); then one tile per this-year goal with a ring for this week's slice (`weekSlice`): linked habits (count vs target), else steps due this week, else what pace needs this week (count goals), White Book pages, or milestones.
  - Year: strip (on pace / behind / to set up), Anchor affirmation, then per area one row per goal: dot, title, pace badge, bar with a dark tick where you should be by now (`goalPace().exp`), "x of y". Long-term goals keep their cards. "Vision" link per area. Desktop: two columns.
- Helpers: `bigRing(pct, color, txt, size)` (ring with centre text), `rdItem`, `rdRing`, `weekSlice`, `nextSteps`, `gyRow`. CSS block "v3.20.0 redesign" at the end of the main style.
- Tested in a browser (phone and desktop, seeded 2027 goals). Files: index.html (APP_VERSION 3.20.0), sw.js (CACHE mm-v3-20-0). **Push the life-app repo.**
- Next batches: Habits as cards like the Miracle Morning card, Today, the goal page, PPP, morning session; then `pacePct` in `gsum` for Folio.

### Redesign mockups (14 Dec 2026) — not built yet
- Andrew: "The overall app is starting to feel cluttered… less wording everywhere… Particularly the Reading section feels overfull." Then: "too similar to Folio now… retain some of the original Life App feel".
- Mockups: https://claude.ai/artifact/8XZ9hZ3U14Ja2UL6osh5n5 (Life App phone: Goals focus list, This week's slice, Reading today-only, Today, Habits, one goal, PPP, Morning step; Life App desktop: Goals, Reading). Folio screens on the same canvas were handed to the Folio chat (`Folio App\Goals-Redesign-Brief.md`).
- Life look kept: Outfit, ink #26241F, dim #77716A, card lines #ECEAE6 with the soft shadow, soft-yellow buttons #F7E4A6 and week card #FBF1D3, gold #D9A520, ticks #4E9A6A, S.A.V.E.R.S step colours, sun mark. Shared with Folio: bar with pace tick, status badges, next-step pill, colour dots.
- Waiting on Andrew: which screens to build first. Folio needs `pacePct` added to `gsum` for its pace tick.

### v3.19.0 (9 Dec 2026) — desktop polish (app only, pushed)
- Side-menu brand (sun + "Life"), goal cards in 2 columns, goal page in two columns (main / side), wider chart, chart labels to 1 decimal when the range is small. Files: index.html (APP_VERSION 3.19.0), sw.js (CACHE mm-v3-19-0).

### Steps on Today's Health card (7 Dec 2026) — fixed in the Health & Fitness worker
- Keys reset 7 Dec: new `LIFE_READ_KEY` (health-coach) = `HF_READ_KEY` (life-api); health-coach `/summary` answers 401 without it, so the route is live.
- Cause: health-coach's `lifeSummary()` sent `today` from the `latest` snapshot, which is the last day touched in a sync (often yesterday); the Life App only shows steps dated today. Now reads `day:<Sydney date>`, falling back to `latest` only if it's today. H&F worker VERSION 2026-12-07a. Deploy: `cd "…\Health & Fitness App\worker"` → `npx wrangler deploy`.

### v3.18.3 (9 Dec 2026) — shareholding goal (app only)
- One-off for Andrew (mark `goal-equity-20`): "Grow Entro shareholding from 5% to 20%" (`gw-equity`), Financial, Just me, 3 years, 12 Jan 2027 to 31 Dec 2030, why, if-then and 7 milestones (raise with Lloyd Mar 2027 … 20% Dec 2030). Adds only what's missing.

### v3.18.2 (9 Dec 2026) — 2027 Work goals (app only)
- One-off for Andrew (mark `work-goals-2027b`, adds only what's missing): updates "$25M revenue by 2029" (Work, Just me, 3 years, 9 Dec 2026 to 31 Dec 2029; why, if-then, 5 milestones, 2027 Role Plan link; habits "9am sales hour" 5×/wk and "Scorecard check (Friday)" 1×/wk, private) or creates it as `gw-25m` if not found by title.
- Adds G1–G6 (`gw-g1`…`gw-g6`), Work, Just me, This year, 12 Jan to 31 Dec 2027, feed into the $25M goal, My updates: G1 reading 3.2→6 $M pipeline; G2 count 0→35 specified projects; G3 reading 8→15 % MQL to SQL; G4 milestones; G5 count 0→6.05 $M Trade Express sales; G6 milestones. Each with why, if-then and milestones as Andrew listed.
- Numbers show up to 2 decimals (6.05, not 6.1).

### v3.18.1 (9 Dec 2026) — Work area (app only)
- New Goals area **Work** (`area-work`, slate #5B6B7E, order 6), shared. Added once on first sign-in (mark `area-work-added`), so deleting it later won't bring it back. Fresh installs get it in the seed list. Shows under "Professional / other" on the Habits Scoreboard.

### v3.18.0 (9 Dec 2026) — PIN lock screen (Worker change: deploy)
- The app opens on a PIN pad (like Health & Fitness), once per browser session (`sessionStorage life_unlocked`). The PIN alone says who you are: `POST /auth/pin {pin}` with no uid; the worker checks it against each profile's secret. Wrong PINs count per connection (10 per 15 min).
- After the first sign-in on a device, a salted SHA-256 of the PIN (`life_pinhash`, per profile) lets it unlock offline. Entering the other person's PIN signs the first out (local data cleared, as with Sign out) and the second in.
- PINs live only as Cloudflare secrets (`PIN_ANDREW`, `PIN_BRONNIA`), never in the page. To change one: `npx wrangler secret put PIN_ANDREW`.
- Worker v3.18.0: `pinLogin` accepts a bare PIN. Settings → Sign in (pick profile + server address) still works.

### v3.17.2 (9 Dec 2026) — new address life.abmco.net (Worker change: deploy)
- Life App at **https://life.abmco.net/**; Health & Fitness at **https://health.abmco.net/** (its own move, 8 Dec). They no longer share browser storage, so today's workout and weigh-ins now come from the server link (`/hf/summary`), which also carries the H&F week `plans` (H&F worker change, 9 Dec). The same-storage read stays as a fallback. `HF_DEFAULT` → https://health.abmco.net/.
- H&F's Done bar returns `ret#done=<rid>`; Bible (1.8.1) and H&F both accept `https://*.abmco.net/` as a return address.
- life-api `ALLOWED_ORIGINS = "https://life.abmco.net,https://asbfmckay.github.io"` → `npx wrangler deploy`.
- Each phone: open life.abmco.net, sign in with your PIN, add to home screen (storage is per address; synced data comes back from the server).
- The page is public (as on github.io); data is behind the PIN. Seeded goal/affirmation text in index.html is visible in the page source.

### v3.17.1 (8 Dec 2026) — Folio link → folio.abmco.net (app only)
- Andrew moved Folio to folio.abmco.net. `FOLIO_URL` updated. Files: `index.html` (APP_VERSION 3.17.1), `sw.js` (CACHE mm-v3-17-1). Push the life-app repo.

### v3.17.0 (7 Dec 2026) — PPP checklist, Strategy on a Page, Weekly Habits Scoreboard (app only, no Worker change)
- Andrew: "yes keep going" (step 4 of the PPP plan).
- **PPP checklist** (PPP › "PPP checklist" card, `rvTab` "check"): the PPP Checklist V12 — 10 sections, 44 items, as short reminders in our own words with the document's numbers (1.1 … 10.6). Tick when in place; tap an item to add notes; "Mark reviewed" (quarterly). Stored in `pppck` (own space: `done` {ref: date}, `notes` {ref: text}, `reviewedAt`). The overview card shows x / 44 and the next unticked item. (The earlier "37" was a miscount; the V12 checklist has 44.)
- **Strategy on a Page** (`rvTab` "sop", link on the Goals & habits card): mission, values (now up to 5), ultimate goal; then long-term (3 / 10 year) and short-term (this year) goals in columns Moral · Family · Financial · Health · Professional / other, read from the goals you already have (area ids area-faith / family / financial / health; anything else is "other"). SMART reminder.
- **Weekly Habits Scoreboard** (`rvTab` "score"; link on the Goals & habits card and "Weekly scoreboard →" on Habits): your habits × Mon–Sun (✓ done, – skipped, ✗ missed so far), tally against each habit's weekly target, %, weekly total; then this year's weekly averages (last 12 shown) and the year average. A habit counts from the week it was added.
- The PPP tab stays highlighted on these pages; each has "‹ My PPP".
- Files: `index.html` (APP_VERSION 3.17.0), `sw.js` (CACHE mm-v3-17-0). Push the life-app repo (after the 3.16.0 Worker deploy).

### v3.16.0 (7 Dec 2026) — Milestones and 90-day sprints over the Folio link (Worker change: deploy)
- Andrew: "Yes go" (step 3). Earlier: "I think having Milestones in Folio is important. Can we also setup a 90 Sprint arrangement as well" — milestones in both apps, one copy kept here; sprints = calendar quarters; 1–3 focus goals.
- life-api: `/link/goals` adds `ms` (milestones of the goals it sends) and `sprints` (the person's `sprint` items); `/link/push` takes `ms` ops (add with Folio's id `ms-f…` / edit text, due, done / del) and `sprint` {q 'YYYY-Qn', goals ≤3 known goal ids, targets} saved as `sprint` `sp-<q>` in `u:<who>`.
- App: PPP › Goals & habits shows "Sprint n, day x: focus goals". Weekly review gets a Sprint box (saved as `sprint` on the review) when the current sprint has focus goals. Sprints are chosen in Folio (Goals page).
- Note: this app's quarterly review uses Dec–Feb style quarters; sprints use calendar quarters (Andrew's choice).
- Files: `index.html` (APP_VERSION 3.16.0), `sw.js` (CACHE mm-v3-16-0), `worker/worker.js` (WORKER_VERSION 3.16.0). **Deploy life-api, then push the life-app repo.**

### v3.15.0 (7 Dec 2026) — PPP tab, monthly Five-Point Reset, desktop layout, white background (Worker change: deploy)
- Andrew: "Go for it! Life App needs to be suitable for desktop as well." / "Just look like a lot of yellow/cream in the background" / "go for it" (step 1 of the PPP plan).
- **Review tab is now PPP** (wheel icon). Tabs inside: PPP · Reset · Week · Quarter · Year · History. Weekly / quarterly / annual / history are unchanged. "Tonight: weekly review → Start" and "Open this week" still go straight to the Week tab.
- **PPP overview**: Mission / Values / Ultimate goal (Edit sheet) and the six PPP steps with a status each: 1 Support crew (next update, in Folio), 2 Reset (x of 5 scored this month), 3 Goals & habits (this-year goals, habits % this week), 4 Financial tracker (last week's Brighta + budget ticks), 5 Checklist (later), 6 Review (last week's review, quarterly due). Tapping a step opens its place.
- **Five-Point Reset** (monthly, own space, `reset` item `rs-YYYY-MM`): per area a 1–10 score (tap again to clear) and notes, key points from the reset plan, and 1–3 actions. Areas = `pillars()` = areas without the Anchor. Phone: one area at a time (tabs + ‹ › buttons); desktop: all five side by side. Below: What's weighing me down (now / make a start / leave with the Lord) and Gold advice, saved in the `ppp` item (own space). Month ‹ › to look back; last 3 months' scores at the foot.
- **Reset actions → Folio**: each is a `gtask` with `goalId: "ppp-reset"`, `areaId`, `month`. life-api `/link/goals` now sends them too (with area name and month). Folio places them under PPP › Reset actions in its next update; until then Folio skips them and they just live here.
- **Desktop (≥1000px)**: the tab bar becomes a side menu (232px), content up to 1120px wide, Today in two columns, other tabs capped at 880px. Phone unchanged.
- **White background**: `--bg` #FFFFFF, drifting colour blobs hidden on the main screens (the morning session keeps its own), card borders #ECEAE6, callouts neutral, sheet white.
- Files: `index.html` (APP_VERSION 3.15.0), `sw.js` (CACHE mm-v3-15-0), `worker/worker.js` (WORKER_VERSION 3.15.0). **Deploy life-api, then push the life-app repo.**

### v3.14.0 (7 Dec 2026) — Areas are the five PPP pillars (app only, no Worker change)
- Andrew: "Yes Moral instead of Faith is good" (aligning the Life App areas with the PPP 5-Point Reset: Moral, Family, Financial, Health, Care for Others).
- `maybeAreasPPP()` (owner's device, once, marker item `mark` `areas-ppp` in hh): renames `area-faith` → **Moral** (id unchanged, so goals keep their area), orders Moral 1 · Family 2 · Financial and purpose 3 · Health 4, adds **Care for Others** (`area-care`, #C9822E, order 5). `SEED_AREAS` updated the same way for a fresh install. "Financial and purpose" kept its name (not asked to change).
- Folio picks the new names up on its next goals sync.
- Next (designs drafted, waiting on Andrew): PPP tab (6-step wheel), monthly Five-Point Reset, desktop layout; Folio crew + meetings.
- Files: `index.html` (APP_VERSION 3.14.0), `sw.js` (CACHE mm-v3-14-0). Push the life-app repo.

### v3.13.0 (7 Dec 2026) — Goal horizons: this year, 3 years, 10 years (Worker change: deploy)
- Andrew (about Folio's Goals page): "Need to be able to sort in different ways - eg rather than just by Shared & Mine it should be by the Goal Type eg Faith, Family etc… How can we display longer term goals that don't necessarily have tasks yet - it might be 3 year goals, 10 year goals etc?"
- **Goal form:** new **Horizon** (This year / 3 years / 10 years; field `horizon`, unset = this year) and **Feeds into** (`feeds` = id of a 3- or 10-year goal). For a 3- or 10-year goal the measurement fields hide (`#gf-meas`), it saves as a milestones goal, and its due date moves to the end of that year (unless you set a later one).
- **Goals tab:** long-term goals are simple cards (`.g-long`: horizon badge in the area colour, title, "By 2036 · why"), listed after the area's this-year goals. `goalPace` says "3 years goal" / "10 years goal" instead of pace. Helpers `HZ`, `hzOf`, `longTerm`.
- **life-api 3.13.0:** `/link/goals` also sends `horizon` and `feeds`, so Folio (v130) can show Area / Horizon / Who views.
- Files: `index.html` (APP_VERSION 3.13.0), `sw.js` (CACHE mm-v3-13-0), `worker/worker.js` (WORKER_VERSION 3.13.0).
- **Deploy:** `cd "…\Life App\asm-miracle-morning\worker"` → `npx wrangler whoami` → `npx wrangler deploy`. Push the life-app repo. Tested in a browser: new 10-year goal → no measurement fields, due 31 Dec 2036, card "10 years · By 2036".

### v3.12.2 (7 Dec 2026) — White Book history tidies itself (app only)
- Reading → White Book: **Other White Books** (others on the go), then **Earlier** = last 5 finished. The rest fold into **All read (n)**, grouped by year (newest first, count per year), with a **Find by number** box (searches all finished ones, opens matching years). Nothing deleted. Previously Earlier was capped at 8, so older ones weren't visible at all.
- Finish date = `closedAt`, else last logged day, else start (`wbEndDate()`). Rows: `wbHistRow()`; search: `wbFind()` via the input listener.
- **Not yet pushed** (with v3.12.1): push life-app in GitHub Desktop.
- Files: `index.html` (APP_VERSION 3.12.2), `sw.js` (CACHE mm-v3-12-2).

### v3.12.1 (7 Dec 2026) — White Book "read up to" in the morning session (app only, no Worker change)
- Andrew: update where he's read up to in the White Book without leaving the Miracle Morning screen. The session's Reading step now shows "WBxxxx · read to page N of M" with a **Read up to page** box + **Update** under the White Book row (`sWbUpto()`); same `r-wb-upto` action as the Reading tab (input chosen by `data-in`). A toast confirms; the step refreshes in place.
- Pushed together with v3.12.2.
- Files: `index.html` (APP_VERSION 3.12.1), `sw.js` (CACHE mm-v3-12-1).

### v3.12.0 (4 Dec 2026) — Folio link: goals ↔ tasks (Worker change: deploy + LINK_KEY)
- Andrew: "linking the task list to align with our Goals set in the Life App… clear as to what our personal goals are and what our shared goals are. Happy to work in lists". Goals are still set here; **every goal becomes a list in Folio** (Shared goals in Folio's Shared space, Just-me goals in that person's Personal space) and **the steps live in Folio**. Folio (v118) has the details.
- **life-api** `/link/goals?who=` and `/link/push` — for Folio's API Worker only, behind the secret **`LINK_KEY`** (same value as Folio's `LIFE_LINK_KEY`; Andrew types it: `npx wrangler secret put LINK_KEY`). `who` = andrew | bronnia; it sees exactly that person's view (`hh` + their `u:`). Push: `log` → one `glog` per step ticked in Folio (`gl-f-<folio task>`, note "Step done: …", `v` empty so counts and weights never move); `steps` → `fsteps` `fs-<goal>` (Folio's steps for that goal); `imported` → `gtask.folio = true`.
- **App**: goal page "Steps · kept in Folio" lists Folio's steps read-only (tick → opens Folio at that goal's list); "Due today" on Today includes them; tasks added here (and the weekly review's next step) still save as `gtask` and Folio brings them across on its next sync, then they're hidden here (`folio:true`, never deleted). Each goal's progress summary is saved as `gsum` `gs-<goal>` (label, pct, pace, next milestone) for Folio to show — shared goals from the owner's phone only, so two phones never take turns overwriting it. `#goal=<id>` opens that goal (Folio's "Open in Life App"), waiting for the first sync if needed.
- Bronnia: her Folio sign-in (Google) isn't set up yet, so for now only Andrew's goals reach Folio. Shared goals already show for her in Folio once she signs in there; her Just-me goals once Folio's `LIFE_BRONNIA_EMAIL` is set.
- Tested end to end against Folio's Worker (both under Node) and both apps in a browser.
- Files: `index.html` (APP_VERSION 3.12.0), `sw.js` (CACHE mm-v3-12-0), `worker/worker.js` (WORKER_VERSION 3.12.0), `worker/wrangler.toml` (comment for LINK_KEY).

- Fix after the first live try: the link key is trimmed before comparing (PowerShell's `$k | npx wrangler secret put` stores a trailing line break, so the keys never matched). Redeploy life-api; no new key needed.

### Your steps for v3.12.0 (with Folio v118)
1. Make up a long random key (40+ letters and numbers). Never paste it in chat.
2. `cd "…\Life App\asm-miracle-morning\worker"` → `npx wrangler whoami` (andrew.bronnia@gmail.com) → `npx wrangler secret put LINK_KEY` (paste the key) → `npx wrangler deploy`. Check /health shows 3.12.0.
3. `cd "…\Folio App\worker"` → `npx wrangler secret put LIFE_LINK_KEY` (the same key) → `npx wrangler deploy`.
4. Push both repos in GitHub Desktop (life-app and Folio).
5. Open the Life App once (it saves the progress summaries), then Folio: Shared goals and My goals appear in the menu within a minute.

### Worker data store (4 Dec 2026)
- life-api's KV namespace is **DB, id `2762b00d622341ac87fd459ae4949c2e`**. `wrangler.toml` had been overwritten with the placeholder, which blocked the v3.5.0 deploy. Never put the placeholder back or run `kv namespace create` (it would point the app at an empty store). When updating worker files, keep the user's `wrangler.toml`.

### v3.11.0 (4 Dec 2026) — White Books: coming up, switch, edit
- Add a White Book as **Add to coming up** (not started) or **Start reading now**. Coming up lists them in number order with a **Start** button.
- More than one on the go: chips at the top switch which is current (shown on Today and in the morning session). Current = latest `curAt`, else latest start.
- Every White Book can be edited (tap its name, or **Edit** under the current one): number, pages, first page, 1 or 2 weeks, start date, read up to page. **Mark finished** closes one off early (`closed:true`); **Reopen** and **Delete** in the edit sheet.
- Fields on `wb`: `status` ("upcoming" or empty), `curAt`, `closed`, `closedAt`. Coming-up books have no start date, so they don't count against the White Book goal until started.

### v3.10.1 (4 Dec 2026) — weight goal uses your actual weigh-ins
- The weight goal and the Today Health card now use your **actual logged weigh-ins** from Health & Fitness (was the 7-day trend).
- No server needed on your phone: Health & Fitness is on the same website, so the Life App reads its log straight from storage (`results-log` weigh-ins, `session-log` workouts, `fitness-<date>` food, `targets`). It's merged with the server summary (`/hf/summary`) when that's deployed, which adds weigh-ins from other devices. Refreshes on opening and whenever you come back to the app.
- The goal is switched to "Updates from Health & Fitness" automatically the first time data is found (flag `life_hf_linked2`), along with the Train / Weigh in / Log food habits ticking themselves.

### v3.10.0 (1 Dec 2026) — goals in Visualisation; step out and resume the morning
- Visualisation step now lists **Your goals** under the area visualisations (shared + yours): title, progress, due date, pace, and the "why". **Open Goals** steps out to the Goals tab.
- The **×** in the morning session no longer ends it: it pauses and steps out to the app. A bar above the tabs shows **Resume morning · Step n of 6 · <step>** and **End**; the Start button reads "Resume my morning". Leaving the app or reloading keeps it (saved state now includes `hidden`; kept up to 12 hours, was 3). End asks to confirm; steps already done stay ticked.
- Affirmations are edited in the app: Goals tab → **Edit** on the Anchor affirmation, or **Vision & affirmation** beside each area. Settings → Affirmations toggles the old character affirmations.

### Status check (27 Nov 2026)
- Live: v3.9.0 pushed to the `life-app` repo and working. Holy Bible App 1.8.0 (Add to subject) pushed.
- Bronnia: same link, signs in with her own PIN. Both PINs were reset by Andrew on 23 Nov (`npx wrangler secret put PIN_ANDREW` / `PIN_BRONNIA`).
- **Worker still to deploy:** /health showed `version 3.1.0` on 23 Nov, so the Health & Fitness link (`/hf/summary`, v3.5.0) isn't live yet. To switch it on: set `LIFE_READ_KEY` on the Health & Fitness worker and `HF_READ_KEY` on life-api to the same value, then `npx wrangler deploy` in `asm-miracle-morning\worker`. Check /health shows 3.5.0.
- Subject box placeholder is just "Subject" (church wording and example removed at Andrew's request).

### v3.9.0 (23 Nov 2026) — Subject Research (Reading)
- New **Subject Research · Family** section on the Reading screen (shared, household space). Type the subject → Add. Each subject has: **Search "<subject>" in the Bible** (opens the Bible app's search in pick mode), up to **3 references**, a **Researched the ministry on this** tick (shows who and when), and **impressions/notes** for each person (yours editable, the other person's shown read-only).
- Items: `research` (`rs-<id>` in hh: subject, date, by, refs [{b,c,v,v2,by}], ministry, minBy, minAt) and `rsnote` (`rn-<rsId>-<uid>` in hh: text). Newest subject open at the top; older ones under "Past subjects".
- Bible link: `?ret=…&rid=rs-<id>&find=<subject>&pick=3`. In the Bible app (1.8.0) tap verses → **Add to subject** → Done returns `#done=rs-<id>|b.c.v.v2,…`; `handleReturn` saves them (no duplicates, max 3) and scrolls to the subject.

### v3.8.3 (17 Nov 2026) — renamed to Life
- App name is now just **Life** (title, home-screen name, header, Settings footer, export file). Replaces "Miracle Life" from v3.8.0.

### v3.8.2 (17 Nov 2026) — Morning Bible ticks carry over to the Bible app
- Every Bible link now adds `&sync=b:c,…`: the Morning Bible chapters ticked in the Life App in the last 30 days. The Bible app (1.7.1, `LifeLink.sync` in main.js) marks any of those not already read, the moment it opens from a Life App link. Add only, never un-marks. A chapter ticked in the Life App shows in the Bible app the next time you open any reading from the Life App.

### v3.8.1 (17 Nov 2026) — Exercise step reads the real plan; session survives other apps
- Exercise step "Today:" now comes from the Health & Fitness week plan (H&F stores it as `plan-<Saturday>` in localStorage; both apps are on asbfmckay.github.io so the Life App reads it directly). Shows the session and minutes, "Rest day", or "Nothing planned in Health & Fitness yet". The old hard-coded Mon–Fri split (HF_DAYS) is gone.
- The morning session is now saved as it runs (`life_session` in localStorage: step, timer, pauses). If the page reloads — e.g. coming back from the Workout or Bible app — it picks up where it was (sessions older than 3 hours are dropped). Coming back with Done from Exercise ticks it and moves to the next step. If two copies of the page are open, the one you return to catches up with the other.
- Health & Fitness app (its own repo, cache hf-v3): the "Done · back to Life App" bar now leaves a note (`life_return`) in shared storage, tries to close its window so the Life App underneath carries on, and otherwise goes to the Life App, which reads the note.

### v3.8.0 (17 Nov 2026) — renamed to Miracle Life
- App name is now **Miracle Life**: page title, home-screen name (manifest name/short_name, apple title), header brand, Settings footer, export file. "Miracle Morning" stays as the name of the morning routine inside the app. Repo/URL (life-app) and the worker (life-api) unchanged.
- Already-installed home-screen icons may keep the old name until removed and re-added.

### v3.7.3 (16 Nov 2026) — Morning Bible read-on
- Morning Bible looked "stuck" once today's chapter was ticked: by design it shows today's chapters (ticked) until midnight, so a behind plan never moved on. Now, once today's reading is done, the Reading screen offers the next chapter: "Read Matthew 2" (opens the Bible app, ticks on return via rid `am-<book>:<chapter>`) or "Mark Matthew 2 read". If behind, a link sets the pace from today (`rplan.start = today`) to clear the behind count.
- Build order reminder: 01, 02, 03, 04a, 04b, 05, 06, 07, 08, 04c (books.js is already inside 05).

### v3.7.2 (16 Nov 2026) — review layout fix
- Weekly and annual review goal rows: the pace pill was being stretched into a tall blob beside the title. Now the title runs full width, with the progress and a small pace pill on the line under it; tighter status buttons and next-step box. `.pace` no longer stretches inside flex rows anywhere.

### v3.7.1 (10 Nov 2026) — data-loss report and safeguard
- Andrew reported a habit he'd made and his Subjects ticks disappeared. Most likely cause: the Life App, Health & Fitness and PPP all live on the same site (asbfmckay.github.io) and share one browser storage. "Clear site data" (the Health & Fitness handover tells you to do this after its updates) or uninstalling with "clear data" wipes all three. Anything not yet synced to the cloud (not signed in, or the Worker not deployed) is then gone.
- Safeguard: a red "Heads up" banner on Today whenever the phone isn't backed up (not signed in, signed out, or sync failing).
- Rule: never clear site data for asbfmckay.github.io. To refresh an app, close and reopen it (all three service workers are network-first).
- Recovery: if the items had ever synced, the Worker keeps daily snapshots (`snap:<space>:<date>`, 14 days) — Claude can write a restore.
- 11 Nov 2026: Andrew confirmed it's sorted (no restore needed).

### v3.7.0 (10 Nov 2026) — all reviews on Monday night, weekly budget check
- Andrew: "make all reviews on Monday night… a weekly budget review — get our finances up to date in Brighta every week and budget review."
- **Weekly review** now reviews the week just ended (Mon–Sun) until it's done, then the current week (`defaultReviewWeek()`). Banner: "Reviews are on Monday night: Brighta up to date, budget reviewed together, then this."
- **Budget · together** section (shared, `budget` item `bud-<monday>` in hh): two ticks — Finances up to date in Brighta, Budget reviewed together — each showing who and when, plus a shared budget note. Ticking "reviewed" also ticks the Monday budget review habit.
- **Today, on Mondays:** a "Tonight: weekly review" row (Brighta · budget · review, with the budget streak) and a Start button until all three are done.
- Quarterly and annual review banners say Monday night. The seeded habit is renamed "Monday budget review" and Goal 8's if–then now reads Monday/Tuesday (one-off patch on Andrew's device). Goals doc and spec doc updated to Monday night.


### v3.6.0 (10 Nov 2026) — Phase 5: reviews and budget status
- **Review tab now has four parts:** Weekly · Quarterly · Annual · History. A dot shows on Quarterly in the last 16 days of a quarter (and 21 days after) until it's done, and on Annual in Nov–Dec (and to 21 Jan) until it's done.
- **Quarterly** (quarters Dec–Feb, Mar–May, Jun–Aug, Sep–Nov): each goal with progress and pace; this quarter's milestones (tick, or "Move to" next quarter); next quarter's milestones (add with number and date); Wins, What I learned, One focus. Saved as `qreview` `qr-<quarter end>` (private) with a snapshot of every goal.
- **Annual** (November): reread each area's 10-year vision (edit inline); for each goal choose Achieved (archived), Carry forward (due → 31 Dec next year) or Let go (archived); biggest wins, lessons, a word for next year; "+ Add a goal for next year". Saved as `areview` `ar-<year>`.
- **History:** every finished weekly, quarterly and annual review, newest first; tap to read it.
- **Budget (weekly review):** "Budget reviewed together this week" from the shared Sunday budget review habit (either of you ticking counts). Brighta isn't live yet — `budgetReviewHtml()` is where its status (on track yes/no, never figures) will go.


### v3.5.0 (10 Nov 2026) — Health & Fitness link (Andrew's profile only)
- **Health & Fitness worker** (`health-coach`): new read-only `GET /summary` behind secret `LIFE_READ_KEY`. **life-api**: new `GET /hf/summary` (Andrew only) that calls it with secret `HF_READ_KEY` (same value); var `HF_URL` = https://health-coach.andrew-bronnia.workers.dev. WORKER_VERSION 3.5.0.
- **Weight goal** (85kg by 30 Apr 2027) now updates from the 7-day trend weight in Health & Fitness (`source:"hf"`). Goal edit has "Updated from: Health & Fitness — trend weight".
- **Habits that tick themselves:** Train (a workout of 5+ min logged), Weigh in (a weigh-in), Log food (food logged that day). Set per habit under "Ticks itself from". Only fills empty days in the last 3 weeks; never unticks.
- **Today:** Health card — trend weight + pace, workouts this week /4, food cal vs target, steps.
- **Exercise step:** shows today's workout (Mon Chest & Triceps … Fri Full Body HIIT) and "Open Workout" opens the Health & Fitness Workout tab with a "✓ Done · back to Life App" bar; Done ticks Exercise.
- Summary is fetched after each sync, at most every 10 minutes, cached on the phone (`life_hf`).

### Your steps for v3.5.0
1. Make up a long random read-only key (e.g. 40 letters/numbers). Never paste it in chat.
2. **Health & Fitness worker:** Cloudflare dashboard → Workers → `health-coach` → Settings → Variables and Secrets → add secret `LIFE_READ_KEY` = that key. Then Edit code → paste the whole new `worker\worker.js` → Deploy.
3. **life-api:** in `asm-miracle-morning\worker`: `npx wrangler secret put HF_READ_KEY` (same key), then `npx wrangler deploy`.
4. Push both repos in GitHub Desktop: `health-fitness` (Life App link bar) and `life-app` (v3.5.0).
5. In Health & Fitness → Settings, set target weight to 85.

### v3.4.0 (10 Nov 2026) — Phase 3: Sharing
- Bronnia signs in with her own PIN (since v3.1). Areas (Faith, Family, Health, Financial) are shared categories; **each person's vision, affirmations, visualisations and daily standard are now private** (`avision` items `av-<areaId>` in `u:<uid>`). Andrew's words were moved out of the shared area items into his own space on his first sync (`maybeMoveAreaWords`), and the shared copies cleared.
- Bronnia's first visit to Goals shows a prompt to write her own vision and affirmations; her morning Affirmations/Visualisation steps read hers.
- Settings → Household lists exactly what's shared and what's private.
- Shared: shared goals (+ milestones, tasks, updates), habits except private ones (each ticks their own), tonight's Psalm, Subjects for the boys, family discussion note. Private: morning routine/streak, vision & affirmations, Scribing, weekly review, Just me goals, private habits, morning plan, Proverb, White Book, ministry.
- Scribing gratitude hint is now "One about the family" (works for both).
- Note: the first-run seed text (goals and affirmations) is inside index.html, which GitHub Pages serves publicly. Once Andrew's data is synced it can be removed — ask Claude.

### Your steps for v3.4.0
1. Push v3.4.0 in GitHub Desktop.
2. Open the app on your phone first (so your words move to private), then Bronnia signs in on hers.

### v3.3.0 (10 Nov 2026) — Goals v2
- **Levels:** Area → 10-year vision → **Goal** (a result by a date) → **Milestones** (dated checkpoints, with a number where it makes sense) → **Habits** (recurring) and **Tasks** (one-off, dated). Standards live in the area affirmation.
- **Goals tab:** clean cards grouped by area (small colour dot, no thick band), each with a progress ring, "x of y", due date, a pace pill (On pace / N behind / Achieved) and Shared tag. 10-year vision folds open under each area. "Vision & affirmation" edits the area in a panel.
- **Tap a goal:** progress ring, chart of you against the on-pace line (straight lines through the milestones), update box (+1 with note for counts, a reading for measures), Why, Milestones (auto-ticked when the number is reached), linked Habits (tick here), Tasks, If–then plan, Notes, Links, Updates log, Edit goal (title, area, Just me/Shared, how it's measured, counted from, start/target/unit, dates, why), archive or delete.
- **Self-updating goals:** NT goal counts New Testament chapters ticked on the Reading tab; Subjects goal counts subjects; White Book goal = White Books finished inside their week of those received (pace = none missed).
- **The 8 goals to 31 Dec 2027** from the goals doc are loaded with milestones, if–then plans, and habits (Subject with the boys 4/wk shared, One-on-one 1/wk, Train 4/wk, Weigh in 1/wk, Log food 6/wk, Terakor step 3/wk, Sunday budget review 1/wk shared) and tasks. The old goal list is archived (kept, hidden). Terakor has no target yet: open it → Edit goal → Target.
- Loaded once, by Andrew's profile after signing in and syncing (flag item `goals-v2` in hh). Bronnia sees the shared goals only.
- **Today:** "Goal steps due" card (tasks due today or overdue). **Weekly review:** each goal with its pace, On track / At risk / Off track, and a next step (becomes a task due in 6 days).
- Data: `goal` (v:2; hh = shared, u: = just me), `ms`, `gtask`, `glog` (one item per update, so two people never overwrite each other), all in the goal's space. Old v1 goals: `archived:true`.
- Files: links only for now (paste a OneDrive/Google link). Uploading files would need storage added to the Worker — ask if wanted.

### Your steps for v3.3.0
1. GitHub Desktop → life-app → commit "v3.3.0 Goals v2" → Push.
2. In the app: Reading → change plan → book by book, Matthew to Revelation, 1 chapter a day.
3. Goals → Terakor → Edit goal → set the target when ready.

### v3.2.1 (10 Nov 2026)
- Removed "Ends if started now" from the Today plan card (Andrew: not really required).

### v3.2.0 (10 Nov 2026) — Phase 2: Reading
- **New Reading tab** (tabs: Today · Reading · Habits · Goals · Review).
- **Morning Bible (yours):** pick a plan — the same six as the Holy Bible app (whole Bible in a year, OT & NT together, NT in 90 days, chronological, Gospels in 30 days, Psalms & Proverbs) or book by book at 1–5 chapters a day. Shows today's chapters, chapters done of total, on track / N behind. Tick all, or tap each chapter. Unread chapters roll forward to the next day (nothing is skipped).
- **Lunchtime Proverb (yours):** a random group of 5–10 verses in a row from Proverbs, new each day, the same all day on every device. Shows on Today from 11am.
- **Tonight's Psalm (family, shared):** methodical from Psalm 1:1. Short Psalms (15 verses or fewer) are one reading; longer ones split into parts of about 10 verses; Psalm 119 by its 8-verse sections. 260 readings, then starts again. Either of you ticking it ticks it for both. "Start from a different Psalm" to jump ahead. Shows on Today from 5pm.
- **White Book (yours):** enter the number (e.g. 1034), pages to read, 1 or 2 weeks, and first page number. It splits the pages over the days left and shows today's pages; falls behind or reads ahead, it re-spreads. "Read up to page" to correct. Earlier White Books listed.
- **Other ministry (yours):** author, volume, pages; tick when read; read list kept with dates.
- **Subjects for the boys (family, shared):** "Bible reading for the young" (Bible & Gospel Trust) — all 218 passages from the PDF, ticked with who and when. Next three shown; "Show the whole list" by book.
- **Holy Bible app link:** the book button on each reading opens the Holy Bible app at that passage (verses highlighted). Its **✓ Done · back to Life App** bar brings you back and ticks it (and marks the chapters read in the Bible app too). Address: https://holy-bible-app.pages.dev/ (change at the bottom of the Reading tab).
- **Today screen:** "Reading today" card (Morning Bible, Proverb after 11am, Psalm after 5pm, White Book). **Session Reading step** shows the morning chapters and today's White Book pages with the same buttons.
- Reminders are the time-of-day cards above; phone notifications are not built (needs push — later if wanted).

**Holy Bible app v1.7.0** (separate project, `Holy Bible App` folder): adds the Life App link bar (`LifeLink` in `src/js/main.js`). Push that repo in GitHub Desktop; Cloudflare Pages rebuilds it. No API change.

### Your steps for v3.2.0
1. GitHub Desktop → Holy Bible App repo → commit "1.7.0 Life App link" → Push.
2. GitHub Desktop → life-app repo → commit "v3.2.0 Reading" → Push.
3. Open the app → Reading → choose your morning plan.

### v3.1.0 (9 Nov 2026) — repo renamed to life-app; habits removed from Folio
- Repo renamed to `life-app` (your choice). New address https://asbfmckay.github.io/life-app/. `manifest.json` id is now `/life-app/`, so reinstall the app on the phone. Saved data on this phone carries over (same site).
- **Phase 1 complete:** Habits removed from Folio (Folio v104, app-only, nothing deleted, Folio's Habits link points here). You hadn't set habits up in Folio, so there was nothing to import.

### v3.1.0 (9 Nov 2026) — PIN sign-in
- Sign-in is now: tap **Andrew** or **Bronnia**, enter your PIN. Email/password removed.
- Two profiles: Andrew (andrew.mckay92@gmail.com, owner) and Bronnia (andrew.bronnia@gmail.com). Set in `PROFILES` at the top of worker.js.
- Each PIN is a Cloudflare secret: `PIN_ANDREW`, `PIN_BRONNIA` (4–8 digits). To change one: `npx wrangler secret put PIN_ANDREW`, type the new PIN (takes effect straight away, no deploy needed).
- 5 wrong PINs locks that profile for 15 minutes. You stay signed in on a device for a year.
- Folio import now asks whose ticks are whose (Andrew / Bronnia / Skip), so Bronnia's ticks on shared habits come across too.
- Bronnia can sign in now: she sees the household goals and all habits and can tick her own. Her own goals/affirmations, reading track and the rest of sharing are Phase 3.

### What's in v3.0.0
- **Tabs:** Today · Habits · Goals · Review. Settings moved to the round button top-right (its dot = sync status: grey not signed in, green saved, yellow waiting, red problem). Reading tab arrives in Phase 2.
- **Today (Morning):** same S.A.V.E.R.S run, timers, overall timer, keep-screen-on, chime/vibrate. Plus **Today's habits** with one-tap ticks.
  - Affirmations step now reads live from Goals: Anchor, Faith, Family, Health, Financial. Your old character list (honesty, trust…) is kept — switch it on in Settings → Affirmations if you want it read too.
  - Visualisation step shows each area's visualisation, highlighting one at a time with its own short timer (step time ÷ number of areas).
  - Scribing step is a form saved as a dated entry: 3 gratitudes, line that struck me, top 3, win from yesterday, open reflection, plus one rotating prompt. Saves as you type. When its timer ends it pauses instead of jumping away. Tap "Scribing" on the Today list to open today's entry any time.
- **Goals:** one card per area (anchor at top). 10-year vision, 12-month goals with % complete, milestones (add/tick/delete, with due dates), daily action, this week's habit score. **Edit** on each card changes vision, goals, affirmation, visualisation in place. Goals marked "suggested" show a yellow tag — tap to confirm.
  - Health "Reach 85kg" is a measured goal (104 → 85kg by 30 Apr 2027); tap Update or use the weekly review to enter your weight. Others are milestone-based. No milestones or habits were seeded (per spec).
- **Habits:** same as Folio — week/month view, tap a day to cycle done → missed → skipped → clear, streak, overall %, notes per day. New: times-a-week target, link to a goal (feeds that area's weekly score), "Both of us" or "Private". Everyone in the household can see each other's habits; you only tick your own.
- **Move habits from Folio:** Settings → Data → Move habits from Folio → choose a Folio backup file (Folio → Settings → Download a backup). Brings habits, every tick and notes. Folio is not changed.
- **Weekly review:** habit scores for the week, the week's Scribing, update measured goals and tick milestones, family discussion note (shared with the household), one thing to do better, notes. Last week's "one thing" shows at the top. Past reviews listed below.
- **Sign-in and sync:** profile + PIN (v3.1). Works offline; changes sync when online (every 30s and on open). Without signing in it still works, saved on the phone only.
- Your v2 data (name, durations, streak history, affirmations) carries over automatically.
- Settings → Data → Download a backup gives a file of everything.

### Decisions made (you didn't pick, so I went with the simplest; easy to change)
- Sign-in: **PIN per profile** (your call, v3.1).
- Hosting: **stays on GitHub Pages** (same address, same GitHub Desktop push). Only the API is on Cloudflare.
- Name: **kept "Miracle Morning"** for now.
- Sharing (from your note): goals are household-shared and either of you can edit; habits visible to both; morning routine, Scribing and reviews private to each person; family discussion notes shared. Bronnia's profile exists now; her own private areas are Phase 3.

### Your steps to go live (approx 10 minutes)
1. Command Prompt:
```
cd "%USERPROFILE%\OneDrive - Criterion Industries\ENTRO\App Projects\Miracle Morning App\asm-miracle-morning\worker"
npx wrangler whoami
npx wrangler kv namespace create DB
```
   `whoami` must show andrew.bronnia@gmail.com (the Cloudflare account Folio uses). Paste the `id` it prints into `wrangler.toml` over `REPLACE_WITH_KV_ID`.
2. Set the PINs and deploy:
```
npx wrangler secret put PIN_ANDREW
npx wrangler secret put PIN_BRONNIA
npx wrangler deploy
```
   Type each PIN (4–8 digits) when asked. Check https://life-api.andrew-bronnia.workers.dev/health shows `"ok":true` and both PINs `"set":true`.
3. Rename the repo: github.com/asbfmckay/asm-miracle-morning → **Settings** → Repository name → `life-app` → Rename. GitHub Desktop keeps working (it follows the rename).
4. Push the app: GitHub Desktop → "v3.1.0 Life App phase 1" → Commit to main → Push origin. Live at https://asbfmckay.github.io/life-app/ in approx 1 minute (check Settings → Pages still shows it switched on).
5. On your phone: uninstall the old Miracle Morning app, open the new address in Chrome, install it again. Settings → Sign in → Andrew → PIN.
6. Folio: push it in GitHub Desktop (v104 — Habits removed). No wrangler step.

If the address differs from life-api.andrew-bronnia.workers.dev, enter it under Sign in → Server address and tell me so I update the default.

### Still to do
- Phone notifications (habit and reading reminders) not built — needs push; ask if wanted.
- Phase 3 Sharing · Phase 4 Links · Phase 5 Brighta and polish (see spec).
- Bronnia's own reading plan, Proverb, White Book and ministry work now under her profile; her own goals/affirmations are Phase 3.

### Tested (in the cloud, not on your phone)
- Old v2 data carried over (streak kept), goals seeded, editing saved, milestones, measured goal update.
- Folio import (private + shared habit, ticks, notes, a second person's ticks kept).
- Habit linked to a goal feeds the weekly score. Full session incl. Scribing autosave. Weekly review save.
- Sign-in + sync against a local copy of the Worker; a second "device" signed in and got everything (habits, goals edits, milestones, family note).
- v3.2: plan picking, Bible app round trip (open → Done → back ticks it, range highlighted), Psalm and Subjects shared between profiles, White Book private.
- v3.1: wrong PIN refused; Andrew and Bronnia sign in on separate devices; Bronnia can't see Andrew's Scribing; Bronnia's tick on a shared habit shows on Andrew's phone; Folio ticks mapped to Bronnia.

## How it works (for future changes)
- Every record is an "item" `{id, type, space, updatedAt, deleted?}`. Spaces: `hh` = household (areas, goals, ms, habit, hm ticks, famnote), `u:<uid>` = private (prefs, mm daily log, scribe, review).
- Saved to localStorage (`life_items`), changes queued in `life_dirty`, pushed to `POST /sync`, pulled from `GET /sync?since=`. Newest `updatedAt` wins per item.
- Worker rules: you can only read `hh` and your own `u:` space; habits only changed by their owner; habit ticks only by the person ticking. Daily snapshot of each space kept 14 days.
- Habit tick docs keep Folio's shape: `hm-<habitId>-<uid>-<YYYY-MM>` with `d` (day → g/r/s) and `n` (day → note).
- Reading items: `rplan` (u:, plan + `done` map "book:chapter" → date), `proverb` `pv-<date>` (u:), `psread` `ps-<round>-<idx>` (hh; idx into the fixed Psalm sequence `PSEQ`), `wb` (u:, `readTo`, `log` date → [from,to]), `ministry` (u:), `subject` `sj-<idx>` (hh; idx into `SUBJECTS`). Don't reorder `SUBJECTS` or change `PSEQ` rules without migrating ids.
- Bible app link: `bibleUrl()` builds `<bible>/?ret=<this app>&rid=<id>[&to][&mark]#Book.c.v`; `handleReturn()` reads `#done=<rid>`.
- Bump `APP_VERSION` (index.html), `WORKER_VERSION` (worker.js) and `CACHE` (sw.js) together. (v3.2.0 had no Worker change.)

## Files
| File | Purpose |
|---|---|
| index.html | The whole app (HTML/CSS/JS in one file) |
| manifest.json | Makes it installable |
| sw.js | Offline cache, network-first. Bump `CACHE` each release |
| worker/worker.js | API Worker: profiles + PIN sign-in, sync, sharing rules |
| worker/wrangler.toml | Worker settings (account, KV id, allowed app address) |
| icon-*.png | App icons |

## Deploying changes
- **App** (index.html, sw.js, icons): GitHub Desktop → Commit to main → Push origin. Live in approx 1 minute; close and reopen the app on the phone.
- **API** (worker/worker.js): `cd worker` then `npx wrangler deploy`. A push does not deploy it.

## Earlier versions
### v2.5.0 (9 Nov 2026) — new step icons
- Silence = dawn over hills, Affirmations = target, Visualisation = lightbulb, Exercise = running shoe. Reading and Scribing unchanged.

### v2.4.0 (9 Nov 2026) — fit + wording
- Home screen tightened so all six steps + Start button fit without scrolling on a typical phone.
- Start/Done/Install buttons now a muted soft yellow.
- Home subheading: "Win the morning, win the day." Affirmations subheading: "Declare who you're becoming."

### v2.3.0 (9 Nov 2026) — beige base
- Background near-white warm cream (#FCFAF6) with only a small yellow glow (v2.3.1).
- Step colours back (olive, green, teal, blue, purple, berry) — deeper, not pastel. Each session step gets a light wash of its colour.
- Start/Done buttons stay yellow (single colour).
- App icon / favicon: muted gold half-sun on white with a straight diagonal soft-yellow fade from the top-left (no round glows, no grey).
- Settings → "Install on this device" button (Chrome install prompt). Hidden once installed.

### v2.2.0 (9 Nov 2026) — yellow & charcoal (superseded by v2.3)
- One colour only: warm yellow/gold + charcoal. No multi-colour gradients, no per-step colours.
- Drifting background is all yellow tones; buttons are solid yellow with a slight same-colour fade.

### v2.1.0 (9 Nov 2026) — soft refresh (colours superseded by v2.2)
- Warm grey-beige base with a slowly drifting pastel background (mint, peach, sky, lilac) — tints to each step's colour during a session.
- Muted step colours, frosted-glass cards, Outfit font at lighter weights, thin-line icons.
- Faded gradient buttons (no heavy solid fills); dial is a faded gradient ring with a gentle breathing glow.
- Little touches: tick pop on the home list, soft bubbles on the finish screen, sections fade/slide in.

### v2.0.0 (9 Nov 2026) — what changed
- Redesign with bottom tab bar (Today / Affirm / Goals / Settings) and a colour per S.A.V.E.R.S step (look softened in v2.1).
- Big countdown ring, large play/pause.
- **Overall timer** on the session screen: segmented progress bar + Elapsed / Remaining / Finish time.
- **Keep screen on** toggle (Settings, and the sun button bottom-right in a session). Uses the Screen Wake Lock API — works in Chrome on Android over https.
- Vibrate between steps (toggle), chime toggle, step durations editable per plan.
- Daily tick-offs + day streak (step auto-ticks when its timer finishes, or if you move on after at least half the time). Tap a circle on the home screen to tick/untick manually.
- Installable app (manifest + icons + service worker). Service worker is network-first, so new deploys show up on next open.
- Uses the same saved-data keys as v1, so existing affirmations, name and durations carry over.

