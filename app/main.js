// main.js — Boot, state, hash router and live controls for HearthLedger.
// The app renders synchronously from local data (data.js) on first load:
// no fetch, no network, no animation. Every total on screen is computed
// from the dataset, so the numbers always reconcile.
import {
  HOUSEHOLD, BUDGETS, CATEGORIES, INCOME, SPENT_BY_CATEGORY,
  NOVEMBER_TRANSACTIONS, MONTHS, GOALS, monthLabel,
} from "./data.js";
import { formatRupiah, formatPct } from "./format.js";
import {
  renderDashboard, renderTransactions, renderBudgets, renderGoals, renderReports,
} from "./views.js";

// ---- Live state (starts as the full November dataset; edits stay in memory)
const state = {
  month: HOUSEHOLD.currentMonth,
  txns: NOVEMBER_TRANSACTIONS.map((t) => ({ ...t })),
  budgets: { ...BUDGETS },
  goals: GOALS.map((g) => ({ ...g })),
  filter: "all",
  search: "",
  sort: "date-desc",
  nextId: 100,
};

function sumIncome(monthId) {
  return INCOME[monthId].reduce((s, e) => s + e.amount, 0);
}

function spentByCategory(monthId) {
  if (monthId === "2026-11") {
    const out = {};
    CATEGORIES.forEach((c) => { out[c.id] = 0; });
    state.txns.forEach((t) => { out[t.cat] = (out[t.cat] || 0) + t.amount; });
    return out;
  }
  return { ...SPENT_BY_CATEGORY[monthId] };
}

function totalBudget() {
  return Object.values(state.budgets).reduce((s, b) => s + b, 0);
}

// Silent self-check: the dataset must reconcile. Nothing is shown and no
// error is thrown in production — a mismatch only appears in the console
// during development, so the shipped page stays error-free.
function selfCheck() {
  const nov = spentByCategory("2026-11");
  const spent = Object.values(nov).reduce((s, v) => s + v, 0);
  if (state.txns.length !== 43 || spent !== 10672750 || sumIncome("2026-11") !== 18050000) {
    console.warn("HearthLedger data check: November totals do not match the spec.");
  }
}

function buildContext() {
  const month = MONTHS.find((m) => m.id === state.month);
  const perCatRaw = spentByCategory(state.month);
  const perCat = {};
  CATEGORIES.forEach((c) => {
    const spent = perCatRaw[c.id] || 0;
    const budget = state.budgets[c.id];
    perCat[c.id] = { spent, budget, left: budget - spent, pct: budget ? (spent / budget) * 100 : 0 };
  });
  const income = sumIncome(state.month);
  const spent = Object.values(perCatRaw).reduce((s, v) => s + v, 0);
  const budgetTotal = totalBudget();
  const history = {};
  MONTHS.forEach((mo) => {
    const inc = sumIncome(mo.id);
    const sp = mo.id === "2026-11"
      ? Object.values(spentByCategory("2026-11")).reduce((s, v) => s + v, 0)
      : Object.values(SPENT_BY_CATEGORY[mo.id]).reduce((s, v) => s + v, 0);
    history[mo.id] = { income: inc, spent: sp, saved: inc - sp, rate: inc ? ((inc - sp) / inc) * 100 : 0 };
  });
  const prev = history["2026-10"];
  const cur = history[state.month];
  return {
    month,
    income,
    spent,
    saved: income - spent,
    rate: income ? ((income - spent) / income) * 100 : 0,
    left: budgetTotal - spent,
    budgetTotal,
    perCat,
    txns: state.txns,
    goals: state.goals,
    history,
    deltas: {
      income: prev.income ? ((cur.income - prev.income) / prev.income) * 100 : 0,
      spent: prev.spent ? ((cur.spent - prev.spent) / prev.spent) * 100 : 0,
      saved: prev.saved ? ((cur.saved - prev.saved) / prev.saved) * 100 : 0,
    },
  };
}

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return ["transactions", "budgets", "goals", "reports"].includes(hash) ? hash : "dashboard";
}

function render() {
  const ctx = buildContext();
  const route = currentRoute();
  const view = document.getElementById("view");
  const ui = { filter: state.filter, search: state.search, sort: state.sort };
  const titles = {
    dashboard: monthLabel(state.month) + " budget",
    transactions: "Transactions",
    budgets: "Budgets",
    goals: "Savings goals",
    reports: "Reports",
  };
  document.title = "HearthLedger — " + titles[route];
  if (route === "transactions") view.innerHTML = renderTransactions(ctx, ui);
  else if (route === "budgets") view.innerHTML = renderBudgets(ctx);
  else if (route === "goals") view.innerHTML = renderGoals(ctx);
  else if (route === "reports") view.innerHTML = renderReports(ctx);
  else view.innerHTML = renderDashboard(ctx);
  document.querySelectorAll(".nav-link").forEach((a) => {
    const target = a.getAttribute("href").replace(/^#\/?/, "") || "dashboard";
    a.classList.toggle("active", target === route);
  });
  document.querySelectorAll(".month-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.month === state.month);
    b.setAttribute("aria-pressed", b.dataset.month === state.month ? "true" : "false");
  });
  const label = document.getElementById("current-month-label");
  if (label) label.textContent = monthLabel(state.month);
  const search = document.getElementById("txn-search");
  if (search && document.activeElement !== search) search.value = state.search;
}

// ---- Live controls (event delegation on the whole document)
function addTransaction(form) {
  const data = new FormData(form);
  const desc = String(data.get("desc") || "").trim();
  const amount = Math.round(Number(data.get("amount")) || 0);
  const cat = String(data.get("cat") || "groceries");
  const dateVal = String(data.get("date") || "2026-11-28");
  const day = Number(dateVal.split("-")[2]) || 28;
  if (!desc || amount <= 0) return;
  state.txns.push({ id: "u" + state.nextId++, day, desc, cat, amount });
  state.month = "2026-11";
  render();
  const note = document.getElementById("qa-note");
  if (note) note.textContent = "Added “" + desc + "” — " + formatRupiah(amount) +
    ". Totals updated everywhere.";
}

function addGoal(form) {
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const target = Math.round(Number(data.get("target")) || 0);
  const monthly = Math.round(Number(data.get("monthly")) || 0);
  if (!name || target <= 0) return;
  const months = monthly > 0 ? Math.ceil(target / monthly) : 0;
  const finishDate = new Date(2026, 10 + months, 1);
  const finish = finishDate.toLocaleString("en-US", { month: "short", year: "numeric" });
  state.goals.push({
    id: "g" + state.nextId++, name, target, saved: 0, monthly,
    note: "Auto-save " + formatRupiah(monthly) + " / month", finish,
  });
  render();
}

function refreshBudgetCard(card, catId) {
  const ctx = buildContext();
  const d = ctx.perCat[catId];
  const set = (role, text) => {
    const el = card.querySelector('[data-role="' + role + '"]');
    if (el) el.textContent = text;
  };
  set("spent", formatRupiah(d.spent));
  set("budget", formatRupiah(d.budget));
  set("left", formatRupiah(d.left));
  set("slider-val", formatRupiah(d.budget));
  set("pct", formatPct(d.pct, 0));
  const fill = card.querySelector(".bar-fill");
  if (fill) {
    fill.style.width = Math.min(100, d.pct).toFixed(1) + "%";
    fill.style.background = d.pct >= 100 ? "#E11D48" : d.pct >= 90 ? "#D97706" : "#059669";
  }
  const summary = document.querySelector('[data-role="summary-left"]');
  if (summary) summary.textContent = formatRupiah(ctx.left);
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "goto-transactions") {
    window.location.hash = "#/transactions";
    setTimeout(() => {
      const input = document.getElementById("qa-desc");
      if (input) input.focus();
    }, 50);
  } else if (action === "goto-nov") {
    state.month = "2026-11";
    render();
  } else if (action === "filter") {
    state.filter = el.dataset.filter;
    render();
  } else if (action === "delete-txn") {
    state.txns = state.txns.filter((t) => t.id !== el.dataset.id);
    render();
  } else if (action === "goal-add") {
    const goal = state.goals.find((g) => g.id === el.dataset.id);
    if (goal) {
      goal.saved = Math.min(goal.target, goal.saved + 100000);
      render();
    }
  } else if (action === "switch-month") {
    state.month = el.dataset.month;
    render();
  }
});

document.addEventListener("input", (event) => {
  const el = event.target;
  if (el.id === "txn-search") {
    state.search = el.value;
    const pos = el.selectionStart;
    render();
    const next = document.getElementById("txn-search");
    if (next) {
      next.focus();
      next.setSelectionRange(pos, pos);
    }
  } else if (el.dataset.action === "budget-slider") {
    const catId = el.dataset.cat;
    state.budgets[catId] = Math.round(Number(el.value) || 0);
    const card = el.closest(".budget-card");
    if (card) refreshBudgetCard(card, catId);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.id === "txn-sort") {
    state.sort = event.target.value;
    render();
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  if (form.dataset.form === "quick-add") addTransaction(form);
  else if (form.dataset.form === "new-goal") addGoal(form);
});

window.addEventListener("hashchange", render);

selfCheck();
render();
