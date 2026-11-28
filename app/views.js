// views.js — View renderers for HearthLedger.
// Each function takes the computed context object (built by main.js) and
// returns an HTML string. Nothing here fetches data: every number comes from
// data.js through main.js, so the totals on screen always match the dataset.
import { formatRupiah, formatPct, formatDelta, formatDay, escapeHtml } from "./format.js";
import { buildIncomeSpendingChart, buildDonut, progressBar, icon } from "./charts.js";
import { CATEGORIES, categoryById, GOALS, INSIGHTS, BUDGET_TIPS, MONTHS } from "./data.js";

function kpiCard(label, value, badge, badgeTone) {
  return '<div class="kpi"><div class="kpi-label">' + label + '</div>' +
    '<div class="kpi-value">' + value + '</div>' +
    '<span class="badge badge-' + badgeTone + '">' + badge + '</span></div>';
}

function categoryBarRow(ctx, cat) {
  const c = ctx.perCat[cat.id];
  const pct = c.pct;
  const tone = pct >= 100 ? "rose" : pct >= 90 ? "amber" : "emerald";
  return '<a class="cat-row" href="#/budgets">' +
    '<span class="cat-name">' + cat.name + '</span>' +
    '<span class="cat-nums">' + formatRupiah(c.spent) + ' <span class="muted">of ' +
    formatRupiah(c.budget) + '</span></span>' +
    '<span class="cat-bar">' + progressBar(pct) + '</span>' +
    '<span class="cat-pct pct-' + tone + '">' + formatPct(pct, 0) + '</span></a>';
}

function txnRow(t, monthLabel) {
  const cat = categoryById(t.cat);
  return '<tr><td data-label="Date">' + formatDay(t.day, monthLabel) + '</td>' +
    '<td data-label="Description">' + escapeHtml(t.desc) + '</td>' +
    '<td data-label="Category"><span class="pill" style="--pill:' + cat.color + '">' +
    cat.name + '</span></td>' +
    '<td data-label="Amount" class="num expense">−' + formatRupiah(t.amount) + '</td>' +
    '<td class="row-del"><button class="del" data-action="delete-txn" data-id="' + t.id +
    '" aria-label="Delete ' + escapeHtml(t.desc) + '" title="Delete">×</button></td></tr>';
}

function goalCard(ctx, goal, large) {
  const pct = goal.target ? (goal.saved / goal.target) * 100 : 0;
  const cls = large ? "goal-card large" : "goal-card";
  return '<article class="' + cls + '">' +
    '<div class="goal-head"><h3>' + escapeHtml(goal.name) + '</h3>' +
    '<span class="goal-pct">' + formatPct(pct) + '</span></div>' +
    '<div class="goal-nums"><strong>' + formatRupiah(goal.saved) + '</strong>' +
    '<span class="muted"> of ' + formatRupiah(goal.target) + '</span></div>' +
    progressBar(pct, { height: large ? 10 : 8 }) +
    '<p class="goal-note">' + escapeHtml(goal.note) + '</p>' +
    '<p class="goal-meta">Auto-save ' + formatRupiah(goal.monthly) + ' / month · ' +
    'on track for ' + escapeHtml(goal.finish) + '</p>' +
    '<button class="btn btn-ghost" data-action="goal-add" data-id="' + goal.id + '">' +
    '+ Add Rp 100.000</button></article>';
}

function insightStrip() {
  const items = INSIGHTS.map((i) =>
    '<li><span class="insight-ico">' + icon(i.icon) + '</span><span>' + i.text + '</span></li>'
  ).join("");
  return '<section class="insights card"><h2>This month so far</h2>' +
    '<ul>' + items + '</ul></section>';
}

function quickAddForm() {
  const options = CATEGORIES.map((c) =>
    '<option value="' + c.id + '"' + (c.id === "groceries" ? " selected" : "") + '>' +
    c.name + '</option>'
  ).join("");
  return '<form class="quick-add" id="quick-add" data-form="quick-add">' +
    '<div class="qa-field"><label for="qa-desc">Description</label>' +
    '<input id="qa-desc" name="desc" type="text" value="Indomaret top-up" required></div>' +
    '<div class="qa-field"><label for="qa-amount">Amount (Rp)</label>' +
    '<input id="qa-amount" name="amount" type="number" min="1000" step="500" value="92000" required></div>' +
    '<div class="qa-field"><label for="qa-cat">Category</label>' +
    '<select id="qa-cat" name="cat">' + options + '</select></div>' +
    '<div class="qa-field"><label for="qa-date">Date</label>' +
    '<input id="qa-date" name="date" type="date" value="2026-11-28" required></div>' +
    '<button class="btn btn-primary" type="submit">' + icon("plus") + ' Add transaction</button>' +
    '<p class="form-note" id="qa-note">Adds to November 2026 and updates every total on this page.</p>' +
    '</form>';
}

export function renderDashboard(ctx) {
  const m = ctx.month;
  const isNov = m.id === "2026-11";
  const deltas = ctx.deltas;
  const kpis =
    kpiCard("Income", formatRupiah(ctx.income), "▲ " + formatDelta(deltas.income) + " vs Oct", "good") +
    kpiCard("Spent", formatRupiah(ctx.spent), "▼ " + formatDelta(deltas.spent) + " vs Oct", "good") +
    kpiCard("Saved", formatRupiah(ctx.saved), formatPct(ctx.rate) + " savings rate", "good") +
    kpiCard("Budget left", formatRupiah(ctx.left),
      formatPct((ctx.left / ctx.budgetTotal) * 100) + " of budget left",
      ctx.left / ctx.budgetTotal < 0.15 ? "warn" : "good");
  const chartRows = MONTHS.map((mo) => ({
    label: mo.short, income: ctx.history[mo.id].income, spent: ctx.history[mo.id].spent,
  }));
  const catRows = CATEGORIES.map((c) => categoryBarRow(ctx, c)).join("");

  let recent;
  if (isNov) {
    const latest = [...ctx.txns].sort((a, b) => b.day - a.day || (b.id < a.id ? -1 : 1)).slice(0, 8);
    recent = '<table class="txns"><thead><tr><th>Date</th><th>Description</th>' +
      '<th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
      latest.map((t) => txnRow(t, m.label)).join("") + '</tbody></table>' +
      '<p class="card-foot"><a href="#/transactions">See all ' + ctx.txns.length +
      ' transactions →</a></p>';
  } else {
    const rows = CATEGORIES.map((c) => {
      const spent = ctx.perCat[c.id].spent;
      return '<tr><td data-label="Category">' + c.name + '</td>' +
        '<td data-label="Spent" class="num expense">−' + formatRupiah(spent) + '</td></tr>';
    }).join("");
    recent = '<p class="panel-note">' + m.label + ' is closed. Monthly totals below — ' +
      'itemised transactions are kept for November.</p>' +
      '<table class="txns"><thead><tr><th>Category</th><th class="num">Spent</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<p class="card-foot"><a href="#/transactions">See November transactions →</a></p>';
  }

  const goals = ctx.goals.map((g) => goalCard(ctx, g, false)).join("");

  return '<div class="page-head"><div><h1>' + m.label.split(" ")[0] + ' budget</h1>' +
    '<p class="muted">' + (isNov ? "28 November 2026 · 2 days left in the month"
      : m.label + " · month closed · " + formatRupiah(ctx.spent) + " spent") + '</p></div>' +
    '<button class="btn btn-primary" data-action="goto-transactions">' + icon("plus") +
    ' Add expense</button></div>' +
    '<section class="kpis" aria-label="Key figures">' + kpis + '</section>' +
    '<div class="grid-main">' +
    '<section class="card"><h2>Income vs spending — last 3 months</h2>' +
    buildIncomeSpendingChart(chartRows) +
    '<p class="chart-note">November saved ' + formatRupiah(ctx.history["2026-11"].saved) +
    ' — the best month of the quarter.</p></section>' +
    '<section class="card"><h2>Budget by category</h2><div class="cat-list">' + catRows +
    '</div></section></div>' +
    '<div class="grid-second">' +
    '<section class="card"><h2>Recent transactions</h2>' + recent + '</section>' +
    '<section class="card"><h2>Savings goals</h2><div class="goal-list">' + goals +
    '</div><p class="card-foot"><a href="#/goals">All goals →</a></p></section></div>' +
    insightStrip();
}

export function renderTransactions(ctx, ui) {
  const m = ctx.month;
  const isNov = m.id === "2026-11";
  let body = "";
  if (isNov) {
    let rows = [...ctx.txns];
    if (ui.filter !== "all") rows = rows.filter((t) => t.cat === ui.filter);
    if (ui.search) {
      const q = ui.search.toLowerCase();
      rows = rows.filter((t) => t.desc.toLowerCase().includes(q) ||
        categoryById(t.cat).name.toLowerCase().includes(q));
    }
    if (ui.sort === "date-asc") rows.sort((a, b) => a.day - b.day);
    else if (ui.sort === "amount-desc") rows.sort((a, b) => b.amount - a.amount);
    else if (ui.sort === "amount-asc") rows.sort((a, b) => a.amount - b.amount);
    else rows.sort((a, b) => b.day - a.day || (b.id < a.id ? -1 : 1));
    const spent = rows.reduce((s, t) => s + t.amount, 0);
    body = '<p class="running-total"><strong>' + rows.length + ' transactions</strong> · ' +
      formatRupiah(spent) + ' spent · ' + formatRupiah(ctx.income) + ' income</p>' +
      '<table class="txns full"><thead><tr><th>Date</th><th>Description</th><th>Category</th>' +
      '<th class="num">Amount</th><th></th></tr></thead><tbody>' +
      (rows.length ? rows.map((t) => txnRow(t, m.label)).join("")
        : '<tr><td colspan="5" class="empty-note">No transactions match this filter.</td></tr>') +
      '</tbody></table>';
  } else {
    const rows = CATEGORIES.map((c) => {
      const spent = ctx.perCat[c.id].spent;
      const budget = ctx.perCat[c.id].budget;
      return '<tr><td data-label="Category">' + c.name + '</td>' +
        '<td data-label="Spent" class="num expense">−' + formatRupiah(spent) + '</td>' +
        '<td data-label="Budget" class="num">' + formatRupiah(budget) + '</td>' +
        '<td data-label="Left" class="num">' + formatRupiah(budget - spent) + '</td></tr>';
    }).join("");
    body = '<p class="panel-note">' + m.label + ' shows monthly totals. Itemised transactions ' +
      'are kept for November — <a href="#/transactions" data-action="goto-nov">open November</a> ' +
      'to add or edit them.</p>' +
      '<table class="txns full"><thead><tr><th>Category</th><th class="num">Spent</th>' +
      '<th class="num">Budget</th><th class="num">Left</th></tr></thead><tbody>' + rows +
      '</tbody></table>';
  }
  const chips = ['<button class="chip' + (ui.filter === "all" ? " active" : "") +
    '" data-action="filter" data-filter="all">All</button>'].concat(
    CATEGORIES.map((c) => '<button class="chip' + (ui.filter === c.id ? " active" : "") +
      '" data-action="filter" data-filter="' + c.id + '">' + c.name + '</button>')
  ).join("");
  return '<div class="page-head"><div><h1>Transactions</h1>' +
    '<p class="muted">' + m.label + ' · every rupiah accounted for</p></div></div>' +
    '<section class="card"><h2>Quick add</h2>' + quickAddForm() + '</section>' +
    '<section class="card"><div class="txn-tools"><div class="chips">' + chips + '</div>' +
    '<div class="search-wrap">' + icon("search") +
    '<input id="txn-search" type="search" placeholder="Search Super Indo, GoFood…" ' +
    'value="' + escapeHtml(ui.search) + '" aria-label="Search transactions"></div>' +
    '<select id="txn-sort" aria-label="Sort transactions">' +
    '<option value="date-desc"' + (ui.sort === "date-desc" ? " selected" : "") + '>Newest first</option>' +
    '<option value="date-asc"' + (ui.sort === "date-asc" ? " selected" : "") + '>Oldest first</option>' +
    '<option value="amount-desc"' + (ui.sort === "amount-desc" ? " selected" : "") + '>Amount: high to low</option>' +
    '<option value="amount-asc"' + (ui.sort === "amount-asc" ? " selected" : "") + '>Amount: low to high</option>' +
    '</select></div>' + body + '</section>';
}

export function renderBudgets(ctx) {
  const pctTotal = ctx.budgetTotal ? (ctx.spent / ctx.budgetTotal) * 100 : 0;
  const cards = CATEGORIES.map((c) => {
    const d = ctx.perCat[c.id];
    const tone = d.pct >= 100 ? "rose" : d.pct >= 90 ? "amber" : "emerald";
    return '<article class="budget-card" data-cat="' + c.id + '">' +
      '<div class="budget-head"><h3>' + c.name + '</h3>' +
      '<span class="cat-pct pct-' + tone + '" data-role="pct">' + formatPct(d.pct, 0) + '</span></div>' +
      '<p class="budget-nums"><strong data-role="spent">' + formatRupiah(d.spent) + '</strong>' +
      '<span class="muted"> spent of </span><strong data-role="budget">' +
      formatRupiah(d.budget) + '</strong></p>' +
      progressBar(d.pct) +
      '<label class="slider-label">Monthly budget: <strong data-role="slider-val">' +
      formatRupiah(d.budget) + '</strong></label>' +
      '<input type="range" min="0" max="5000000" step="50000" value="' + d.budget +
      '" data-action="budget-slider" data-cat="' + c.id +
      '" aria-label="' + c.name + ' monthly budget">' +
      '<p class="budget-left"><span data-role="left">' + formatRupiah(d.left) +
      '</span> left this month</p>' +
      '<p class="budget-tip">' + BUDGET_TIPS[c.id] + '</p></article>';
  }).join("");
  return '<div class="page-head"><div><h1>Budgets</h1>' +
    '<p class="muted">November 2026 · drag a slider and every figure updates</p></div></div>' +
    '<section class="card summary-bar"><div class="summary-text"><strong>Total budget ' +
    formatRupiah(ctx.budgetTotal) + '</strong><span class="muted"> · spent ' +
    formatRupiah(ctx.spent) + ' · <span data-role="summary-left">' +
    formatRupiah(ctx.left) + '</span> left</span></div>' +
    progressBar(pctTotal, { height: 10 }) +
    '<span class="summary-pct">' + formatPct(pctTotal) + ' used</span></section>' +
    '<div class="budget-grid">' + cards + '</div>';
}

export function renderGoals(ctx) {
  const totalSaved = ctx.goals.reduce((s, g) => s + g.saved, 0);
  const cards = ctx.goals.map((g) => goalCard(ctx, g, true)).join("");
  return '<div class="page-head"><div><h1>Savings goals</h1>' +
    '<p class="muted">' + formatRupiah(totalSaved) +
    ' saved across all goals · auto-save runs every payday</p></div></div>' +
    '<div class="goal-grid">' + cards + '</div>' +
    '<section class="card"><h2>Start a new goal</h2>' +
    '<form class="quick-add" id="new-goal" data-form="new-goal">' +
    '<div class="qa-field"><label for="ng-name">Goal name</label>' +
    '<input id="ng-name" name="name" type="text" value="New laptop" required></div>' +
    '<div class="qa-field"><label for="ng-target">Target (Rp)</label>' +
    '<input id="ng-target" name="target" type="number" min="100000" step="100000" value="6000000" required></div>' +
    '<div class="qa-field"><label for="ng-monthly">Auto-save / month (Rp)</label>' +
    '<input id="ng-monthly" name="monthly" type="number" min="50000" step="50000" value="500000" required></div>' +
    '<button class="btn btn-primary" type="submit">' + icon("plus") + ' Add goal</button>' +
    '<p class="form-note">The new goal appears below with 0% progress and its own +Rp 100.000 button.</p>' +
    '</form></section>';
}

export function renderReports(ctx) {
  const chartRows = MONTHS.map((mo) => ({
    label: mo.short, income: ctx.history[mo.id].income, spent: ctx.history[mo.id].spent,
  }));
  const donutSlices = CATEGORIES.map((c) => ({
    name: c.name, color: c.color, amount: ctx.perCat[c.id].spent,
  }));
  const tableRows = MONTHS.map((mo) => {
    const h = ctx.history[mo.id];
    return '<tr><td data-label="Month">' + mo.label + '</td>' +
      '<td data-label="Income" class="num">' + formatRupiah(h.income) + '</td>' +
      '<td data-label="Spent" class="num">' + formatRupiah(h.spent) + '</td>' +
      '<td data-label="Saved" class="num good-text">' + formatRupiah(h.saved) + '</td>' +
      '<td data-label="Savings rate" class="num">' + formatPct(h.rate) + '</td></tr>';
  }).join("");
  return '<div class="page-head"><div><h1>Reports</h1>' +
    '<p class="muted">Three months at a glance · September – November 2026</p></div></div>' +
    '<div class="grid-main"><section class="card"><h2>Income vs spending — last 3 months</h2>' +
    buildIncomeSpendingChart(chartRows) +
    '<p class="chart-note">November saved ' + formatRupiah(ctx.history["2026-11"].saved) +
    ' — the best month of the quarter.</p></section>' +
    '<section class="card"><h2>Where November went</h2>' + buildDonut(donutSlices) +
    '</section></div>' +
    '<section class="card"><h2>Month by month</h2>' +
    '<table class="txns full"><thead><tr><th>Month</th><th class="num">Income</th>' +
    '<th class="num">Spent</th><th class="num">Saved</th><th class="num">Savings rate</th>' +
    '</tr></thead><tbody>' + tableRows + '</tbody></table></section>' +
    '<section class="insights card"><h2>What the numbers say</h2><ul>' +
    INSIGHTS.map((i) => '<li><span class="insight-ico">' + icon(i.icon) +
      '</span><span>' + i.text + '</span></li>').join("") +
    '<li><span class="insight-ico">' + icon("trend") + '</span><span>' +
    'Spending fell three months in a row while income rose — the gap is now ' +
    formatRupiah(ctx.history["2026-11"].saved) + ' a month, and that gap is what funds the goals above.' +
    '</span></li></ul></section>';
}
