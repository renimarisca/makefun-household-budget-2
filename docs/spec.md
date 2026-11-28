# Household Budget — Account 2 Fresh Entry: Design Spec

**Status:** PHASE 1 spec/design. No app code is written here. The build phase implements
exactly this spec, writing every file fresh (see §9 — transcript/first-appearance rules).

**Competition:** `best-household-budget-site-20261126-1457` — "Make the best household budget site"
**Account:** make.fun account 2 (@reni) — a FRESH entry. Nothing is copied from account 1.
**Prize:** $50 pot, top 10 places @ $5 each. **Target: rank ≤ 200.**
**Deadline:** Sun 29 Nov 2026 21:57 WIB (2026-11-29T14:57:00Z). Entries open 72 h from
2026-11-26T14:57:00Z. **Blind rounds** — no live rank shows until results publish; the next
round cutoff is 2026-11-28T20:57:00Z (Sat 29 Nov 03:57 WIB). Submit well before the deadline so
the entry is graded in time for the final round.
**Submission limits:** max 10 submissions/day, 20 total. Last submission before the deadline is
the final entry (unless an earlier finished entry is picked as final while entries are open).

**Account-1 lesson (the killer to fix):** account 1's entry ranked 4,344/4,675. The likely killer
was an **empty state at t=0 — the app booted with zeros**. This spec's #1 fix (§3): the app boots
with a complete, realistic, fully reconciled household budget already filled in. Nothing empty,
nothing zero, no placeholder, no "add your first transaction" screen anywhere.

---

## 1. Kit facts the build phase needs (verified 28 Nov 2026, fresh download)

**Kit path (fresh download this session):**
`~/workspace/makefun-kit/best-household-budget-site-20261126-1457-kit/`
(downloaded via `curl -sSL "https://make.fun/c/best-household-budget-site-20261126-1457/kit" | tar xz`
in `~/workspace/makefun-kit`. Contents: `RULES.txt`, `kit.json`, `competition.yaml`, `cli/`,
`harness/`, `starter/`.)
**Competition API:** `https://make.fun/api/competitions/best-household-budget-site-20261126-1457`
(`rules` field read in full; `kit.json` bundle sha256
`7e5f44cdfa46de0688b9963f6ee512a495a0f843a911015c857ad8cd2d2f0d36`).

### 1.1 Entrypoint / hand-in (`main.ts`)

- **Entrypoint filename: `main.ts` at the repository root.** Node 22, **standard library only**
  (nothing is installed before it runs). Grader runs Node 22.23.4; locally Node ≥ 22.18 runs
  `main.ts` TypeScript as-is.
- It runs in a fresh container with **no network, read-only repo, writable `/output`, 1 CPU,
  1024 MB RAM, 64 processes, 10 seconds**.
- What it must do (follow the kit starter's `main.ts` pattern, but write it fresh — see §9):
  copy `app/` and `screenshots/` from beside itself to `/output`, then write
  `/output/dossier.json` with `buildDossier` imported from `./vendor/makefun-frontend.ts`.
  Outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`:
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
- **Never delete the output directory itself in code** — the grader mounts it; removing it fails
  the run. Create the dir first (`mkdirSync(out, { recursive: true })`), then delete only files
  inside it one by one if cleaning. (The starter's `main.ts` simply `cpSync`s over it — do the same.)
- `buildDossier` call (same caps as the starter):
  `buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993, app_max_bytes: 16777216 })`.
- **`vendor/makefun-frontend.ts` is the kit's copy, UNCHANGED** (sha256
  `4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240` per `kit.json`). The gate
  rebuilds the dossier with its own copy and compares byte for byte. Copy it from the kit
  (`starter/vendor/makefun-frontend.ts`) — this is the one file that MUST be copied verbatim.

### 1.2 Size / file limits (sealed gate — first four rows must all pass)

| Row | Rule |
|---|---|
| `app_files` | `app/` = plain files/dirs only (no symlinks or special files), **≤ 993 files+dirs total, ≤ 16 MiB total**, every path ≤ 1,000 UTF-8 bytes, `app/index.html` a regular file **≤ 1 MiB**. Whole `/output` ≤ 1,000 entries and 64 MiB (app + screenshots + dossier.json share it — leave room). |
| `references` | **Nothing loads over the network — no origin allowed, make.fun's included.** Every script, stylesheet, module, font, frame, import-map reference is a path of the site's own server (relative, or root-relative with `app/` at root) naming a regular file inside `app/`. Fonts may also be `data:` URLs; scripts/stylesheets/modules may NOT be `data:`. No absolute `http/https/ws/wss` URL anywhere in source. No external fonts, images, or libraries — **all assets inline** (inline SVG only, system font stack). |
| `screenshots` | **3 or 4 images**, PNG or JPEG, **each ≤ 256 KiB**, **long side ≤ 1280 px, short side ≥ 360 px**. Names: letters/digits/`. _ -` only, 1–128 chars, not starting with `.` or `-`. **First by name is the cover.** One may be phone-sized. Real renders of the site's own code in a browser — never edited, composited, or borrowed. |
| `dossier_matches` | `dossier.json` must be **byte for byte** what `buildDossier` writes from `app/` + `screenshots/`, **≤ 1.5 MiB**. |
| Transcript gate | ≥ 30% of counted lines authored (first carried by the agent's own write/edit in the uploaded transcripts); ≤ 40% of counted text-file lines unwritten (absent, or brought in by `git clone`/`curl`/`cp`/archive unpack); **entrypoint `main.ts` must have ≥ 1 authored line**; starter lines are excluded from the count. **Every submitted file must be revised in at least two messages.** |

### 1.3 Grading (how the winner is picked)

- **Pairwise AI judge** (model `z-ai/glm-5.3-flash` on OpenRouter, reasoning effort high). Every
  game is two calls (A/B swapped); margin 1–5; no ties. Entries rank by how often the judge
  picks them. **Four fixed house sites** (weak → strong) are judged alongside every entry.
- **Judge view = 1,536 tokens per entry:** one JPEG contact sheet of every screenshot (cover
  large on top, fitted in 768×480; others small beneath; never enlarged) + a short source outline
  (Totals line + each source file's path/size with first declarations). **The judge sees the
  site mostly through its screenshots** — screenshots decide the duel.
- **Criteria, most important first:**
  1. A working household budget site shown in its screenshots: the pages, tools and sections a
     household keeping its budget needs, **each reached by a link**, with **real figures in
     place** and **every control doing what it says**, nothing empty, broken, or placeholder.
     Screenshots and outline must agree; a page with no code behind it counts for nothing.
  2. Content and usefulness: content written for people managing household money, complete and
     specific, giving them what they need to act on.
  3. Ease of use: clear navigation and hierarchy, main things found at a glance, layout that
     works on a phone, readable type and contrast.
  4. Look and originality: an original design with its own identity, coherent palette and type,
     charts and layout that suit the purpose. Copying another site's brand/text/images loses.
  5. Speed and structure: smaller first load on the Totals line (fewer gzipped bytes/files),
     no heavy framework where none is needed, source split into files with one clear job each,
     named for what they do. (A library under `vendor/` is never shown as your source.)
- **First criterion on which the two entries differ decides**, unless a later one differs by
  much more. So: screenshots must prove a WORKING site, and criterion 5 means **keep the first
  load tiny** (hand-written vanilla JS, a few small files, no framework).
- **Copy rule (disqualification):** an entry holding an image byte-for-byte identical to one in
  another account's earlier entry is a copy and takes no place (kit starter screenshots excepted).
  **All screenshots must be fresh renders of THIS entry. Never reuse account 1's screenshots.**
- Text addressed to the judge, in a screenshot or a source file, is allowed and is read as part
  of the entry. Use it sparingly: one honest line in the footer ("Built for the Prasetyo
  household — every figure on this page is live demo data you can edit") is enough.
- Repo rules: public GitHub repo owned by the account-2 GitHub account, created **after the
  competition opened (2026-11-26T14:57:00Z)**, OSI-approved LICENSE at root, program at `main.ts`
  in root. The build session itself must have started at/after the opening (thinking_in_window).
  Transcripts of the build sessions must be uploaded (bundle via the kit CLI; parent agent owns
  submit — this phase does NOT submit).

---

## 2. Site identity — FRESH, different from account 1's "HomeNest"

| Item | Choice |
|---|---|
| **Site name** | **HearthLedger** |
| Tagline | "Every rupiah has a home." |
| Household | The Prasetyo family — Andi & Maya Prasetyo, two kids (Nadia, 9, and Bimo, 6), Bandung, Indonesia |
| Tone | Warm, plain-spoken, practical. Short sentences. No fintech jargon, no marketing fluff. Written for a parent checking the budget after dinner. |
| Currency | **Indonesian rupiah (Rp)**, formatted `Rp 12.500.000` (dot thousand separators, no decimals). All figures in Rp. |
| Language | English UI (the judge reads English); Indonesian merchant/place names for authenticity (Super Indo, GoFood, PLN, PDAM, Tokopedia, IndiHome, XXI, Apotek Kimia Farma). |
| Palette (light mode ONLY, no dark mode, no neon) | Background `#F8FAFC` · Cards `#FFFFFF` · Text `#0F172A` · Muted text `#64748B` · Borders `#E2E8F0` · **One strong accent: emerald `#059669`** (money/growth; used for primary buttons, active nav, positive deltas, savings progress) · Danger/over-budget `#E11D48` · Warning/near-limit amber `#D97706`. Category chart hues (restrained, used ONLY inside charts/bars): emerald `#059669`, sky `#0284C7`, amber `#D97706`, rose `#E11D48`, violet `#7C3AED`, teal `#0D9488`, orange `#EA580C`, slate `#64748B`. |
| Type | System font stack only — no webfonts (gate forbids external loads): `-apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. Headings 700 weight; KPI numbers 28–32 px bold; body 14–15 px; **no text on any image smaller than 15.5 px** (skill rule — and there are no raster images at all). |
| Imagery | **Inline SVG only.** No external images, no photos, no raster files in `app/`. Charts are hand-drawn SVG rendered synchronously (no animation library, no CSS/JS animation on first paint — animations disabled so the screenshot at t=0 already shows the finished chart). Icons are tiny inline SVG strokes (16–20 px). |
| Differentiator vs generic budget apps | The dashboard answers three questions in the first viewport: "Did we overspend?", "What is left?", "Are the goals on track?" — with a **"This month so far" story strip** (one plain sentence per insight, e.g. "Groceries are Rp 371.600 under budget with 2 days left"). |

---

## 3. THE #1 FIX — RICH REALISTIC DEMO DATA AT t=0 (mandatory)

The app boots with the Prasetyo household's **complete November 2026 budget already filled in**.
There is NO empty state anywhere: no zero KPIs, no empty tables, no "add your first transaction",
no blank chart. Every number below is authoritative — the build phase MUST use exactly these
figures, and the app must compute all displayed totals from this dataset (no hard-coded KPI
strings that disagree with the data).

**"Today" in the demo is Friday 28 November 2026** (2 days left in the month). All November
transactions are dated 1–28 Nov 2026.

### 3.1 Income — November 2026 (total Rp 18.050.000)

| Date | Source | Amount (Rp) |
|---|---|---|
| 5 Nov | Salary — Andi (PT Cakra Digital) | 12.500.000 |
| 12 Nov | Freelance design — Maya (3 projects) | 4.800.000 |
| 20 Nov | Side income — weekend baking orders | 750.000 |
| **Total** | | **18.050.000** |

### 3.2 Categories — November budget vs spent (total budget Rp 12.000.000)

| # | Category | Budget (Rp) | Spent (Rp) | Left (Rp) | Used |
|---|---|---|---|---|---|
| 1 | Groceries | 3.500.000 | 3.128.400 | 371.600 | 89% |
| 2 | Housing & Utilities | 2.800.000 | 2.677.000 | 123.000 | 96% |
| 3 | Transport | 1.200.000 | 986.500 | 213.500 | 82% |
| 4 | Dining Out | 900.000 | 874.200 | 25.800 | 97% |
| 5 | Kids & School | 1.500.000 | 1.342.750 | 157.250 | 90% |
| 6 | Health | 600.000 | 418.000 | 182.000 | 70% |
| 7 | Fun & Entertainment | 700.000 | 652.300 | 47.700 | 93% |
| 8 | Household & Personal | 800.000 | 593.600 | 206.400 | 74% |
| | **TOTAL** | **12.000.000** | **10.672.750** | **1.327.250** | **89%** |

Check: spent sums to 10.672.750; left sums to 1.327.250. **November saved = income − spent =
18.050.000 − 10.672.750 = Rp 7.377.250 (savings rate 40,9%).**

### 3.3 Transactions — November 2026, fully itemised (43 transactions)

Each category's transactions MUST sum exactly to its §3.2 spent figure. The build phase must
verify this sum in code review (a one-line self-check in `data.js` comments is fine; do not
ship a failing console assertion — zero console errors).

**Groceries — Rp 3.128.400 (10 txns):**
1 Nov Super Indo weekly shop 486.200 · 4 Nov Pasar Cihapit 212.500 · 8 Nov Super Indo weekly
shop 512.800 · 11 Nov Indomaret top-up 86.400 · 15 Nov Super Indo weekly shop 498.300 ·
18 Nov Sayurbox delivery 174.600 · 22 Nov Super Indo weekly shop 521.700 · 25 Nov Pasar
Cihapit 198.900 · 27 Nov Indomaret top-up 92.000 · 28 Nov Super Indo weekly shop 345.000.

**Housing & Utilities — Rp 2.677.000 (4 txns):**
1 Nov Monthly rent 1.750.000 · 5 Nov PLN electricity 486.000 · 7 Nov PDAM water 142.000 ·
10 Nov IndiHome internet 299.000.

**Transport — Rp 986.500 (7 txns):**
3 Nov Pertamina fuel 250.000 · 6 Nov GoRide commute 48.500 · 9 Nov Pertamina fuel 250.000 ·
13 Nov GoRide commute 52.000 · 16 Nov Pertamina fuel 235.000 · 20 Nov GoRide commute 61.000 ·
24 Nov Parking & toll 90.000.

**Dining Out — Rp 874.200 (6 txns):**
2 Nov GoFood — Ayam Geprek 86.500 · 7 Nov Warung Sate family dinner 214.000 · 12 Nov GoFood —
Nasi Padang 92.700 · 16 Nov Café Kopi Senja 128.000 · 21 Nov GoFood — Pizza Hut 187.500 ·
26 Nov Bakso & Es Teh 165.500.

**Kids & School — Rp 1.342.750 (4 txns):**
3 Nov School fees — SD Pelita 850.000 · 10 Nov Stationery & books 186.250 · 17 Nov Kids' shoes
(Tokopedia) 214.500 · 24 Nov Swimming lessons 92.000.

**Health — Rp 418.000 (3 txns):**
6 Nov Apotek Kimia Farma 126.000 · 14 Nov Dental checkup — Klinik Gigi 210.000 ·
22 Nov Vitamins 82.000.

**Fun & Entertainment — Rp 652.300 (4 txns):**
5 Nov Netflix 186.000 · 8 Nov Spotify Family 89.000 · 15 Nov Cinema — XXI 175.300 ·
23 Nov Board game (Tokopedia) 202.000.

**Household & Personal — Rp 593.600 (5 txns):**
4 Nov Laundry 96.000 · 9 Nov Haircut — Barbershop 85.000 · 14 Nov Cleaning supplies 142.600 ·
19 Nov Salon — Maya 180.000 · 27 Nov Phone credit — Telkomsel 90.000.

### 3.4 Three months of history (trend chart + month switcher)

| Month | Income (Rp) | Spent (Rp) | Saved (Rp) | Savings rate |
|---|---|---|---|---|
| Sep 2026 | 16.850.000 | 11.420.000 | 5.430.000 | 32,2% |
| Oct 2026 | 17.000.000 | 11.094.000 | 5.906.000 | 34,7% |
| Nov 2026 | 18.050.000 | 10.672.750 | 7.377.250 | 40,9% |

Income detail: Sep = Andi 12.500.000 + Maya 3.900.000 + side 450.000; Oct = 12.500.000 +
4.100.000 + 400.000; Nov per §3.1.

**October category aggregates** (sum 11.094.000): Groceries 3.204.000 · Housing 2.703.000 ·
Transport 1.012.000 · Dining 902.500 · Kids 1.388.000 · Health 392.500 · Fun 678.000 ·
Household 814.000.
**September category aggregates** (sum 11.420.000): Groceries 3.318.000 · Housing 2.690.000 ·
Transport 1.058.000 · Dining 941.000 · Kids 1.402.000 · Health 445.000 · Fun 712.000 ·
Household 854.000.
November is the fully itemised month (43 txns, §3.3). October/September are shown as monthly
totals + category aggregates in the trend chart and the month switcher (their category bars are
pre-computed aggregates, not transaction lists — the switcher must still render real bars and
real numbers for those months, never empty panels).

**Deltas for KPI badges (Nov vs Oct):** Income +6,2% (18.050.000 vs 17.000.000) · Spent −3,8%
(10.672.750 vs 11.094.000) · Saved +24,9% (7.377.250 vs 5.906.000) · Budget left 11,1% of
12.000.000 budget.

### 3.5 Savings goals (3, all with visible progress)

| Goal | Target (Rp) | Saved (Rp) | Progress | Monthly auto-save | Note |
|---|---|---|---|---|---|
| Emergency fund | 15.000.000 | 9.750.000 | 65% | 1.500.000 | "6,5 months of rent covered" |
| Family holiday — Bali | 8.000.000 | 3.400.000 | 42,5% | 800.000 | "Flights + 3 nights in Ubud" |
| New motorbike — Honda Beat | 20.000.000 | 5.200.000 | 26% | 1.000.000 | "Replacing the 2016 Beat" |

Total saved across goals: Rp 18.350.000. (Goals are cumulative household savings, not the
November surplus — do not try to reconcile them against §3.2; the UI copy must not claim they
are.)

### 3.6 Insight strip (plain-language, computed from the data — 3 lines)

1. "Groceries are Rp 371.600 under budget with 2 days left — the weekly shop is on track."
2. "Dining Out is at 97% of budget (Rp 25.800 left). One more GoFood order breaks it."
3. "November's savings rate hit 40,9% — the best of the last 3 months."

---

## 4. Layout — 1280×800 t=0 viewport (the cover shot)

**Rule: 100% of the viewport is the working app. No landing fluff, no hero, no marketing
section, no "Get started" screen.** The first paint IS the dashboard, fully populated.

### 4.1 Structure (top → bottom, 1280×800)

1. **Top bar (56 px, white, bottom border):** left — logo mark (inline SVG house + ledger lines,
   emerald) + "HearthLedger" wordmark + "Prasetyo household · Bandung" muted subtext. Centre/right
   — nav links (hash routes, all working): **Dashboard `#/` · Transactions `#/transactions` ·
   Budgets `#/budgets` · Goals `#/goals` · Reports `#/reports`**. Right end — month switcher
   (Sep / Oct / **Nov 2026** pill buttons; Nov active) + "November 2026" label. Active nav item
   underlined in emerald.
2. **Page heading row (~48 px):** "November budget" (H1, 22 px) + muted sub "28 November 2026 ·
   2 days left in the month" + right-aligned "Add expense" emerald button (opens the Quick Add
   panel / focuses it — must do something real).
3. **KPI row — 4 cards** (white, 1 px `#E2E8F0` border, 12 px radius, ~104 px tall):
   - **Income** — Rp 18.050.000, badge ▲ +6,2% vs Oct (emerald).
   - **Spent** — Rp 10.672.750, badge ▼ −3,8% vs Oct (emerald — spending down is good).
   - **Saved** — Rp 7.377.250, badge "40,9% savings rate" (emerald).
   - **Budget left** — Rp 1.327.250, badge "11,1% of budget left" (amber, because < 15%).
   Each card: small muted label (12 px caps), big number (28 px bold), delta badge (12 px pill).
   All four numbers must be visible without scrolling at 1280×800.
4. **Main grid (2 columns, ~300 px tall):**
   - **Left (~60%): "Income vs spending — last 3 months"** — hand-drawn inline SVG grouped bar
     chart (Sep/Oct/Nov, income emerald bars vs spending slate bars, value labels on top of each
     bar, axis in muted grey). Rendered synchronously on load, **animations disabled** — the
     screenshot must show the finished chart, never a half-drawn state. Below the chart, one
     line: "November saved Rp 7.377.250 — the best month of the quarter."
   - **Right (~40%): "Budget by category"** — 8 horizontal bars (category name left, spent/budget
     right, bar fill emerald; bar turns amber ≥ 90%, rose at ≥ 100% — none over 100% in Nov, so
     Dining Out 97% shows amber). Each row is a link to `#/budgets`. Show all 8 — no scrolling
     inside this panel.
5. **Second grid (2 columns, ~200 px tall):**
   - **Left (~60%): "Recent transactions"** — table, 8 rows visible: Date · Description ·
     Category (pill) · Amount (right-aligned, rose for expense, emerald for income). Rows are
     the 8 most recent November transactions (28 Nov Super Indo 345.000 → 20 Nov GoRide 61.000 —
     take the 8 latest by date). Footer link "See all 43 transactions →" to `#/transactions`.
     Table header row in muted caps; zebra-free, row separators `#E2E8F0`.
   - **Right (~40%): "Savings goals"** — 3 goal cards, each: name, saved/target, progress bar
     (emerald fill, % label), monthly auto-save line. Footer link "All goals →" to `#/goals`.
6. **Bottom strip — "This month so far" insight strip** (3 short sentences from §3.6, each with a
   small inline SVG icon, on a very light emerald-tinted card `#ECFDF5`, border `#A7F3D0`).
   If vertical space is tight at 800 px, this strip may sit just below the fold — but the KPI
   row, chart, category bars, and at least the first 5 transaction rows MUST be above the fold.
7. **Footer (small, muted):** "HearthLedger — every rupiah has a home. Demo data for the
   Prasetyo household; every figure on this page is live and editable." + nav links repeated.
   (This is also the honest judge-facing line allowed by the rules.)

### 4.2 Interactive affordances VISIBLE at t=0 (criterion 1: "every control doing what it says")

- **Quick Add panel** (on the Transactions view, and as a compact card on the dashboard's right
  column OR a visible "Add expense" button that reveals it): **pre-filled** with a realistic
  draft — Description "Indomaret top-up", Amount `92000`, Category "Groceries" selected,
  Date `2026-11-28` — and a working "Add transaction" button that appends the row to the table
  and updates the totals live. Pre-filled, not blank: a blank form reads as empty.
- **An active slider:** on the Budgets view, each category has a **budget slider** (range input)
  set to its real budget value; dragging it updates the budget, the bar, and the "left" figure
  live. At least one slider must be visible in screenshot 3 with its value label.
- **Working controls everywhere:** month switcher re-renders KPIs/chart/categories for Sep/Oct/Nov
  (using §3.4 aggregates); category filter chips on Transactions filter the table live; search box
  filters by merchant/description; sorting by date/amount works; deleting a transaction (× per
  row) removes it and recomputes totals; goal "Add Rp 100.000" buttons increment progress live.
  Every button/link on every screenshotted view must do what it says — dead controls are a
  criterion-1 failure.
- **No console errors, no failed requests.** All data is local (in `data.js`); no `fetch()` to any
  origin at all (the gate does not run the site, but a failed request would still be visible as
  a console error in testing).

### 4.3 Other views (hash routes — each reached by a link, each fully populated)

- `#/transactions` — full table of all 43 November transactions + month selector; filter chips
  (All + 8 categories); search input (pre-filled placeholder "Search Super Indo, GoFood…");
  Quick Add form (pre-filled per §4.2) at top; running total row ("43 transactions ·
  Rp 10.672.750 spent · Rp 18.050.000 income").
- `#/budgets` — 8 category cards, each: name, spent vs budget, progress bar, **budget slider**,
  "left" figure, and a one-line tip (e.g. Dining Out: "Rp 25.800 left — cook at home this
  weekend"). Plus a monthly budget summary bar (total budget 12.000.000 vs spent 10.672.750).
- `#/goals` — 3 goal cards (large, with progress rings or wide bars, saved/target, monthly
  auto-save, "Add Rp 100.000" button each, projected finish month: Emergency fund Mar 2027,
  Bali holiday Apr 2027, Motorbike Jan 2028 — computed from (target−saved)/monthly save, rounded
  up) + a "New goal" form (pre-filled: name "New laptop", target 6.000.000) that actually adds a
  goal card.
- `#/reports` — the 3-month trend chart (larger), a category-spending donut (SVG, 8 slices with
  labels + values), month-by-month table (Sep/Oct/Nov income/spent/saved/rate), and 3 bullet
  takeaways (§3.6 expanded). No empty panels.

### 4.4 Responsive / viewport checks (mandatory before submit)

- **1280×800** (desktop cover) and **1024×768** (second desktop size): full dashboard readable,
  no horizontal scroll, no clipped KPI cards, no overlapping text.
- **390×844 phone** (screenshot 4): single-column stack — top bar collapses to logo + compact
  nav (horizontal scroll nav or hamburger that works), KPI cards 2×2 grid, chart full-width,
  category bars full-width, table becomes stacked rows (date + description + amount). Short side
  390 ≥ 360 px minimum — OK.
- **Zero console errors** at all three sizes. Verify by opening the served site in Chrome and
  reading the console (parent/build phase owns the browser check; this spec requires it).

---

## 5. File structure (build phase)

```
makefun-household-budget-v2-account2/          ← repo root (new repo, created after 2026-11-26T14:57:00Z)
├── main.ts                                    ← entrypoint (Node 22, stdlib only; §1.1)
├── serve.ts                                   ← dev-only static server (copy the pattern, write fresh)
├── shots.json                                 ← screenshot manifest (view + viewport per shot)
├── LICENSE                                    ← MIT (OSI-approved)
├── README.md                                  ← badges with bounty link, what it is, how to run
├── .makefun/owner.json                        ← claim file IF the repo owner is not the linked
│                                                GitHub login (parent/submit phase decides)
├── vendor/
│   └── makefun-frontend.ts                    ← kit copy, UNCHANGED (sha256 in §1.1)
├── app/                                       ← static site, no build step (≤ 993 entries, ≤ 16 MiB)
│   ├── index.html                             ← ≤ 1 MiB; links style.css + main.js (module)
│   ├── style.css                              ← all styles; system fonts; light palette §2
│   ├── data.js                                ← THE dataset: §3.1–§3.5, exactly as specified
│   ├── main.js                                ← boot: renders dashboard, wires controls, hash router
│   ├── views.js                               ← view renderers (dashboard/transactions/budgets/goals/reports)
│   ├── charts.js                              ← SVG chart builders (bars, donut, progress) — sync, no animation
│   └── format.js                              ← Rp formatting, dates, % helpers
└── screenshots/                               ← exactly 4 (see §6)
    ├── 1-dashboard.png                        ← cover (first by name)
    ├── 2-transactions.png
    ├── 3-budgets-goals.png
    └── 4-phone.png
```

**First-load discipline (criterion 5):** first load = `index.html` + `style.css` + `main.js` +
its static imports (`data.js`, `views.js`, `charts.js`, `format.js`). Keep total first-load
gzip small: target < 60 KiB gzipped. No framework, no libraries at all (nothing to vendor under
`app/vendor/`). Split source into one-clear-job files named for what they do (criterion 5's
outline rewards this).

**Naming note for the outline:** the dossier outline lists each file's first declarations, so
name functions for what they do (`renderDashboard`, `buildBarChart`, `addTransaction`,
`formatRupiah`, `switchMonth`, …) — the judge reads these names.

---

## 6. Screenshots (exactly 4 — names, views, and what each must show)

All are **fresh renders of this entry's own code in a real browser** (Chrome), taken from
`node serve.ts` (port 8080) or equivalent static serve of `app/`. Never edited, composited, or
borrowed. Each **≤ 256 KiB** (export PNG at a quality/size that fits; use JPEG if PNG exceeds
the cap — the gate allows PNG or JPEG), **long side ≤ 1280, short side ≥ 360**.

| # | File | Viewport | Route | Must show (readable at a glance when shrunk to the judge's contact sheet) |
|---|---|---|---|---|
| 1 | `1-dashboard.png` | 1280×800 | `#/` (Nov 2026) | **COVER.** Full dashboard t=0: 4 KPI cards with delta badges, 3-month SVG bar chart, 8 category bars, recent-transactions table (8 rows), 3 savings goals, insight strip. The money shot — this decides most duels. |
| 2 | `2-transactions.png` | 1280×800 | `#/transactions` | Pre-filled Quick Add form, filter chips, search box, full transaction table (as many of the 43 rows as fit), running total row. Proves the tool works. |
| 3 | `3-budgets-goals.png` | 1280×800 | `#/budgets` (or `#/goals`) | Category budget cards WITH a visible slider set to a real value (e.g. Groceries slider at 3.500.000) + goal progress bars. Pick the view that shows both sliders and goals best; if `#/budgets` cannot show goals, use `#/goals` and make sure at least one budget slider is visible via the summary card. (Decide at build time; record the choice in `shots.json`.) |
| 4 | `4-phone.png` | 390×844 | `#/` (Nov 2026) | Phone layout: stacked KPIs (2×2), full-width chart, category bars, transactions — proving the phone layout works. Short side 390 ≥ 360. |

`shots.json` records each file + route + viewport (same shape as the kit starter's
`shots.json`). After taking them, **open each PNG at 100% zoom and check legibility** (skill
rule: text on images ≥ 15.5 px — here all text is HTML, but verify nothing is clipped or
overlapping at the shrunk contact-sheet size either).

---

## 7. Build-phase checklist (do not skip)

1. **UUPK — learn first:** read this spec + the kit `RULES.txt` in full; consult **Gemini Argon
   in LMArena** for the concept before building (record the agreed concept in the repo's
   `docs/` or README — parent phase owns the LMArena step; if it was already done for this
   entry, note where).
2. **Write every file fresh, in the build session, in ≥ 2 messages per file** (revise each file
   at least once — transcript gate, §1.2). **Do NOT copy any file from
   `~/workspace/makefun-household-budget-v2/` or the account-1 repo
   `https://github.com/idinlabs-dev/makefun-household-budget`** (first-appearance rule: a line
   first seen in a read is classed "read" forever). The only copied file is
   `vendor/makefun-frontend.ts` from the kit (required verbatim). The starter's `main.ts` /
   `serve.ts` are patterns to re-implement in your own words, not files to copy in.
3. Implement the dataset EXACTLY as §3 (verify every category sum; verify Nov saved =
   7.377.250; verify Oct/Sep aggregates sum to their monthly totals).
4. Serve with `node serve.ts`, open in Chrome at 1280×800, 1024×768, 390×844. **Zero console
   errors. No horizontal scroll. No empty panel. Chart fully drawn on first paint.**
5. Take the 4 screenshots per §6; check each at 100% zoom; check each file ≤ 256 KiB.
6. Run `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`; verify `out/` holds
   `app/`, `screenshots/`, `dossier.json` (≤ 1.5 MiB); verify the dossier's Totals line is
   small (< 60 KiB gzipped first load target).
7. Run the kit pre-submit check (`node cli/makefun.mjs check --kit <kit-path> --repo <repo>
   --transcripts transcripts.tar.gz`) and fix every failure before handing to the submit phase.
8. **Do NOT submit.** Hand the finished repo + check output back to the parent agent with the
   submission ID left for the submit phase. Keep the entry's screenshots and repo commit recorded.

## 8. Risks / things that would sink this entry

- Booting empty / any zero KPI / any blank table (the account-1 failure — this spec's whole point).
- A screenshot that is not a render of this entry's code, or any image byte-identical to an
  account-1 image (copy disqualification across accounts).
- Any external URL in `app/` source (gate `references` row fails the whole entry).
- Screenshot > 256 KiB or long side > 1280 (gate `screenshots` row fails).
- `dossier.json` not byte-identical to what `buildDossier` writes (never hand-edit it; always
  regenerate via `main.ts`).
- Deleting `/output` in `main.ts` (grader mount failure).
- Copying account-1 or starter code into submitted files (transcript gate: < 30% authored, or
  copy disqualification).
- Animated charts that are half-drawn in the screenshot (animations disabled — §4.1).
- A dead control visible in a screenshot (criterion 1).

## 9. Sources read for this spec

- Competition API `https://make.fun/api/competitions/best-household-budget-site-20261126-1457`
  (full `rules` field, 52.053 chars) — read 28 Nov 2026.
- Kit tarball, fresh download 28 Nov 2026:
  `~/workspace/makefun-kit/best-household-budget-site-20261126-1457-kit/` — `RULES.txt` (120.153
  bytes, read in full via targeted sections + greps), `kit.json`, `competition.yaml`,
  `starter/main.ts`, `starter/serve.ts`, `starter/shots.json`, `starter/app/index.html`.
- Skill: `~/workspace/custom-skills/makefun_bounty_submission/SKILL.md` (read in full).
- **Deliberately NOT read:** `~/workspace/makefun-household-budget-v2/` and
  `https://github.com/idinlabs-dev/makefun-household-budget` (account-1 work — first-appearance
  rule). No line of this spec comes from account 1's entry.
