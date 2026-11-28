# HearthLedger — Household Budget Site

[![Make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/renimarisca/makefun-household-budget-2/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/renimarisca/makefun-household-budget-2/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**HearthLedger** is a household budget site built for the
[best household budget site bounty](https://make.fun/c/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
on make.fun. Its tagline is *"Every rupiah has a home."*

It follows the Prasetyo household — Andi & Maya, with kids Nadia (9) and Bimo (6) in
Bandung, Indonesia — through their November 2026 budget. The dashboard opens on a
complete, fully reconciled month: Rp 18.050.000 of income, Rp 10.672.750 spent across
eight categories, Rp 7.377.250 saved (a 40,9% savings rate), three savings goals with
live progress, and all 43 November transactions itemised. Nothing boots empty.

## What it does

- **Dashboard** — income / spent / saved / budget-left KPIs with month-on-month
  deltas, a 3-month income-vs-spending bar chart, budget-by-category bars, recent
  transactions, savings goals, and a plain-language "This month so far" insight strip.
- **Transactions** — all 43 November transactions with category filter chips, a
  search box, date/amount sorting, per-row delete, and a pre-filled Quick Add form
  that appends a transaction and recomputes every total live.
- **Budgets** — eight category cards, each with a budget slider that updates the
  budget, the bar, and the "left" figure as you drag it.
- **Goals** — three savings goals (emergency fund, Bali holiday, new motorbike) with
  "Add Rp 100.000" buttons and projected finish months, plus a pre-filled new-goal
  form that really adds a goal card.
- **Reports** — the 3-month trend chart, a category-spending donut, a
  month-by-month table (Sep / Oct / Nov), and written takeaways.

Everything runs locally in the browser. No framework, no network requests, no
external fonts or images — charts are hand-drawn inline SVG and the type is the
system font stack. The first load is a handful of small vanilla-JS files.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Open <http://localhost:8080> and use the top navigation (Dashboard, Transactions,
Budgets, Goals, Reports) or the Sep / Oct / Nov month switcher. `main.ts` is the
make.fun entrypoint: it copies `app/` and `screenshots/` to the output directory
and writes `dossier.json`. Verify it locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
