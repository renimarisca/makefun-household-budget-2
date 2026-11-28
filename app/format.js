// format.js — Rupiah, date and percent helpers for HearthLedger.
// One job: turn raw numbers into the exact strings the UI shows. All money
// is Indonesian rupiah, written with dot thousand separators and no decimals.

export function formatRupiah(amount) {
  const n = Math.round(Number(amount) || 0);
  return "Rp " + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Short form for chart labels, e.g. 18050000 -> "Rp 18,05 jt".
export function formatRupiahShort(amount) {
  const n = Math.round(Number(amount) || 0);
  if (n >= 1000000) {
    // "18,05 jt" — trim trailing zeros so 18.500.000 reads "Rp 18,5 jt".
    const jt = (n / 1000000).toFixed(2).replace(".", ",")
      .replace(/,(\d*?)0+$/, ",$1").replace(/,$/, "");
    return "Rp " + jt + " jt";
  }
  if (n >= 1000) {
    return "Rp " + Math.round(n / 1000) + " rb";
  }
  return "Rp " + n;
}

// Percent with a comma decimal separator, e.g. 40.9 -> "40,9%".
export function formatPct(value, digits = 1) {
  return Number(value).toFixed(digits).replace(".", ",") + "%";
}

// Signed delta, e.g. +6.2 -> "+6,2%", -3.8 -> "-3,8%".
export function formatDelta(value, digits = 1) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return sign + formatPct(Math.abs(value), digits);
}

// "28 Nov 2026" from a day number inside the current demo month.
export function formatDay(day, monthLabel) {
  const shortMonth = monthLabel.split(" ")[0].slice(0, 3);
  const year = monthLabel.split(" ")[1];
  return day + " " + shortMonth + " " + year;
}

export function monthShort(monthLabel) {
  return monthLabel.split(" ")[0].slice(0, 3) + " " + monthLabel.split(" ")[1];
}

// Escape user-typed text before it is inserted into the page.
export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
