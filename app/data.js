// data.js — The Prasetyo household's demo dataset for HearthLedger.
// November 2026 is fully itemised (43 expense transactions + 3 income
// entries). September and October are monthly totals with category
// aggregates. Every figure here is authoritative: the app computes all
// displayed totals from this file and never hard-codes a KPI string.
//
// Reconciliation (checked at boot by a silent self-check in main.js):
//   Nov income  12.500.000 + 4.800.000 + 750.000      = 18.050.000
//   Nov spent   sums of the 8 category lists          = 10.672.750
//   Nov saved   18.050.000 - 10.672.750                =  7.377.250
//   Oct spent   category aggregates                   = 11.094.000
//   Sep spent   category aggregates                   = 11.420.000

export const HOUSEHOLD = {
  name: "Prasetyo household",
  members: "Andi & Maya Prasetyo, Nadia (9), Bimo (6)",
  city: "Bandung",
  todayLabel: "28 November 2026",
  daysLeft: 2,
  currentMonth: "2026-11",
};

// The standing monthly budget. The household keeps the same category
// budgets every month, so September and October reuse these figures.
export const BUDGETS = {
  groceries: 3500000,
  housing: 2800000,
  transport: 1200000,
  dining: 900000,
  kids: 1500000,
  health: 600000,
  fun: 700000,
  household: 800000,
};

export const CATEGORIES = [
  { id: "groceries", name: "Groceries", color: "#059669" },
  { id: "housing", name: "Housing & Utilities", color: "#0284C7" },
  { id: "transport", name: "Transport", color: "#D97706" },
  { id: "dining", name: "Dining Out", color: "#E11D48" },
  { id: "kids", name: "Kids & School", color: "#7C3AED" },
  { id: "health", name: "Health", color: "#0D9488" },
  { id: "fun", name: "Fun & Entertainment", color: "#EA580C" },
  { id: "household", name: "Household & Personal", color: "#64748B" },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[7];
}

// Income entries per month: [day, source, amount].
export const INCOME = {
  "2026-09": [
    { day: 5, source: "Salary — Andi (PT Cakra Digital)", amount: 12500000 },
    { day: 12, source: "Freelance design — Maya", amount: 3900000 },
    { day: 20, source: "Side income — weekend baking orders", amount: 450000 },
  ],
  "2026-10": [
    { day: 5, source: "Salary — Andi (PT Cakra Digital)", amount: 12500000 },
    { day: 12, source: "Freelance design — Maya", amount: 4100000 },
    { day: 20, source: "Side income — weekend baking orders", amount: 400000 },
  ],
  "2026-11": [
    { day: 5, source: "Salary — Andi (PT Cakra Digital)", amount: 12500000 },
    { day: 12, source: "Freelance design — Maya (3 projects)", amount: 4800000 },
    { day: 20, source: "Side income — weekend baking orders", amount: 750000 },
  ],
};

// Category aggregates for months without itemised transactions.
export const SPENT_BY_CATEGORY = {
  "2026-09": {
    groceries: 3318000, housing: 2690000, transport: 1058000, dining: 941000,
    kids: 1402000, health: 445000, fun: 712000, household: 854000,
  },
  "2026-10": {
    groceries: 3204000, housing: 2703000, transport: 1012000, dining: 902500,
    kids: 1388000, health: 392500, fun: 678000, household: 814000,
  },
};

// November 2026, fully itemised: 43 expense transactions.
// Each category list sums exactly to its monthly spent figure.
export const NOVEMBER_TRANSACTIONS = [
  // Groceries — 3.128.400 (10)
  { id: "t01", day: 1, desc: "Super Indo weekly shop", cat: "groceries", amount: 486200 },
  { id: "t02", day: 4, desc: "Pasar Cihapit", cat: "groceries", amount: 212500 },
  { id: "t03", day: 8, desc: "Super Indo weekly shop", cat: "groceries", amount: 512800 },
  { id: "t04", day: 11, desc: "Indomaret top-up", cat: "groceries", amount: 86400 },
  { id: "t05", day: 15, desc: "Super Indo weekly shop", cat: "groceries", amount: 498300 },
  { id: "t06", day: 18, desc: "Sayurbox delivery", cat: "groceries", amount: 174600 },
  { id: "t07", day: 22, desc: "Super Indo weekly shop", cat: "groceries", amount: 521700 },
  { id: "t08", day: 25, desc: "Pasar Cihapit", cat: "groceries", amount: 198900 },
  { id: "t09", day: 27, desc: "Indomaret top-up", cat: "groceries", amount: 92000 },
  { id: "t10", day: 28, desc: "Super Indo weekly shop", cat: "groceries", amount: 345000 },
  // Housing & Utilities — 2.677.000 (4)
  { id: "t11", day: 1, desc: "Monthly rent", cat: "housing", amount: 1750000 },
  { id: "t12", day: 5, desc: "PLN electricity", cat: "housing", amount: 486000 },
  { id: "t13", day: 7, desc: "PDAM water", cat: "housing", amount: 142000 },
  { id: "t14", day: 10, desc: "IndiHome internet", cat: "housing", amount: 299000 },
  // Transport — 986.500 (7)
  { id: "t15", day: 3, desc: "Pertamina fuel", cat: "transport", amount: 250000 },
  { id: "t16", day: 6, desc: "GoRide commute", cat: "transport", amount: 48500 },
  { id: "t17", day: 9, desc: "Pertamina fuel", cat: "transport", amount: 250000 },
  { id: "t18", day: 13, desc: "GoRide commute", cat: "transport", amount: 52000 },
  { id: "t19", day: 16, desc: "Pertamina fuel", cat: "transport", amount: 235000 },
  { id: "t20", day: 20, desc: "GoRide commute", cat: "transport", amount: 61000 },
  { id: "t21", day: 24, desc: "Parking & toll", cat: "transport", amount: 90000 },
  // Dining Out — 874.200 (6)
  { id: "t22", day: 2, desc: "GoFood — Ayam Geprek", cat: "dining", amount: 86500 },
  { id: "t23", day: 7, desc: "Warung Sate family dinner", cat: "dining", amount: 214000 },
  { id: "t24", day: 12, desc: "GoFood — Nasi Padang", cat: "dining", amount: 92700 },
  { id: "t25", day: 16, desc: "Café Kopi Senja", cat: "dining", amount: 128000 },
  { id: "t26", day: 21, desc: "GoFood — Pizza Hut", cat: "dining", amount: 187500 },
  { id: "t27", day: 26, desc: "Bakso & Es Teh", cat: "dining", amount: 165500 },
  // Kids & School — 1.342.750 (4)
  { id: "t28", day: 3, desc: "School fees — SD Pelita", cat: "kids", amount: 850000 },
  { id: "t29", day: 10, desc: "Stationery & books", cat: "kids", amount: 186250 },
  { id: "t30", day: 17, desc: "Kids' shoes (Tokopedia)", cat: "kids", amount: 214500 },
  { id: "t31", day: 24, desc: "Swimming lessons", cat: "kids", amount: 92000 },
  // Health — 418.000 (3)
  { id: "t32", day: 6, desc: "Apotek Kimia Farma", cat: "health", amount: 126000 },
  { id: "t33", day: 14, desc: "Dental checkup — Klinik Gigi", cat: "health", amount: 210000 },
  { id: "t34", day: 22, desc: "Vitamins", cat: "health", amount: 82000 },
  // Fun & Entertainment — 652.300 (4)
  { id: "t35", day: 5, desc: "Netflix", cat: "fun", amount: 186000 },
  { id: "t36", day: 8, desc: "Spotify Family", cat: "fun", amount: 89000 },
  { id: "t37", day: 15, desc: "Cinema — XXI", cat: "fun", amount: 175300 },
  { id: "t38", day: 23, desc: "Board game (Tokopedia)", cat: "fun", amount: 202000 },
  // Household & Personal — 593.600 (5)
  { id: "t39", day: 4, desc: "Laundry", cat: "household", amount: 96000 },
  { id: "t40", day: 9, desc: "Haircut — Barbershop", cat: "household", amount: 85000 },
  { id: "t41", day: 14, desc: "Cleaning supplies", cat: "household", amount: 142600 },
  { id: "t42", day: 19, desc: "Salon — Maya", cat: "household", amount: 180000 },
  { id: "t43", day: 27, desc: "Phone credit — Telkomsel", cat: "household", amount: 90000 },
];

export const MONTHS = [
  { id: "2026-09", label: "September 2026", short: "Sep 2026" },
  { id: "2026-10", label: "October 2026", short: "Oct 2026" },
  { id: "2026-11", label: "November 2026", short: "Nov 2026" },
];

export function monthLabel(monthId) {
  const m = MONTHS.find((x) => x.id === monthId);
  return m ? m.label : monthId;
}

// Savings goals. These are cumulative household savings, not the November
// surplus — the UI never claims otherwise. Projected finish months are
// ceil((target − saved) / monthly save) counted from November 2026:
// Emergency 3,5 → 4 months → Mar 2027; Bali 5,75 → 6 months → May 2027;
// Motorbike 14,8 → 15 months → Feb 2028.
export const GOALS = [
  {
    id: "emergency", name: "Emergency fund", target: 15000000, saved: 9750000,
    monthly: 1500000, note: "6,5 months of rent covered", finish: "Mar 2027",
  },
  {
    id: "bali", name: "Family holiday — Bali", target: 8000000, saved: 3400000,
    monthly: 800000, note: "Flights + 3 nights in Ubud", finish: "May 2027",
  },
  {
    id: "bike", name: "New motorbike — Honda Beat", target: 20000000, saved: 5200000,
    monthly: 1000000, note: "Replacing the 2016 Beat", finish: "Feb 2028",
  },
];

// Plain-language insights, computed from the November figures.
export const INSIGHTS = [
  {
    icon: "cart",
    text: "Groceries are Rp 371.600 under budget with 2 days left — the weekly shop is on track.",
  },
  {
    icon: "alert",
    text: "Dining Out is at 97% of budget (Rp 25.800 left). One more GoFood order breaks it.",
  },
  {
    icon: "trend",
    text: "November's savings rate hit 40,9% — the best of the last 3 months.",
  },
];

export const BUDGET_TIPS = {
  groceries: "Weekly shops at Super Indo keep this steady — one more shop fits before month end.",
  housing: "Rent, PLN, PDAM and IndiHome are all paid. Nothing left to come this month.",
  transport: "Fuel twice a month plus GoRide covers the commute — Rp 213.500 to spare.",
  dining: "Rp 25.800 left — cook at home this weekend and this category stays green.",
  kids: "School fees are paid. Swimming and shoes are in — a calm end to the month.",
  health: "Dental checkup done, vitamins stocked. Rp 182.000 of headroom.",
  fun: "Netflix, Spotify and one cinema trip — Rp 47.700 left for a quiet weekend.",
  household: "Laundry, haircuts and salon all covered. Rp 206.400 to spare.",
};
