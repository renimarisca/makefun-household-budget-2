// charts.js — Inline SVG chart builders for HearthLedger.
// Every chart is drawn synchronously as a plain string: no animation, no
// library, no canvas, no CSS transition on first paint. The screenshot at
// t=0 therefore always shows the finished chart, never a half-drawn state.
import { formatRupiah, formatRupiahShort } from "./format.js";

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, r, startAngle);
  const [ex, ey] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return "M " + sx.toFixed(1) + " " + sy.toFixed(1) + " A " + r + " " + r +
    " 0 " + large + " 1 " + ex.toFixed(1) + " " + ey.toFixed(1);
}

// Grouped bar chart: income (emerald) vs spending (slate) per month.
// rows: [{ label, income, spent }] — value labels sit on top of each bar.
export function buildIncomeSpendingChart(rows) {
  const W = 640, H = 180, padTop = 26, padBottom = 26, padLeft = 8, padRight = 8;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent))) * 1.12;
  const chartH = H - padTop - padBottom;
  const groupW = (W - padLeft - padRight) / rows.length;
  const barW = 34;
  let bars = "";
  rows.forEach((row, i) => {
    const cx = padLeft + groupW * i + groupW / 2;
    const incomeH = (row.income / max) * chartH;
    const spentH = (row.spent / max) * chartH;
    const yBase = padTop + chartH;
    bars +=
      '<rect x="' + (cx - barW - 4).toFixed(1) + '" y="' + (yBase - incomeH).toFixed(1) +
      '" width="' + barW + '" height="' + incomeH.toFixed(1) +
      '" rx="4" fill="#059669"><title>Income ' + row.label + ': ' + formatRupiah(row.income) + '</title></rect>' +
      '<rect x="' + (cx + 4).toFixed(1) + '" y="' + (yBase - spentH).toFixed(1) +
      '" width="' + barW + '" height="' + spentH.toFixed(1) +
      '" rx="4" fill="#64748B"><title>Spent ' + row.label + ': ' + formatRupiah(row.spent) + '</title></rect>' +
      '<text x="' + (cx - barW / 2 - 4).toFixed(1) + '" y="' + (yBase - incomeH - 7).toFixed(1) +
      '" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">' +
      formatRupiahShort(row.income) + '</text>' +
      '<text x="' + (cx + barW / 2 + 4).toFixed(1) + '" y="' + (yBase - spentH - 7).toFixed(1) +
      '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">' +
      formatRupiahShort(row.spent) + '</text>' +
      '<text x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12" fill="#64748B">' +
      row.label + '</text>';
  });
  const legend =
    '<g font-size="12" fill="#475569">' +
    '<rect x="8" y="2" width="10" height="10" rx="2" fill="#059669"/>' +
    '<text x="22" y="11">Income</text>' +
    '<rect x="86" y="2" width="10" height="10" rx="2" fill="#64748B"/>' +
    '<text x="100" y="11">Spent</text></g>';
  // Faint gridlines at 25/50/75% of the scale, so bar heights can be read
  // against something instead of floating in white space.
  let grid = "";
  [0.25, 0.5, 0.75].forEach((f) => {
    const y = padTop + chartH * (1 - f);
    grid += '<line x1="' + padLeft + '" y1="' + y.toFixed(1) + '" x2="' + (W - padRight) +
      '" y2="' + y.toFixed(1) + '" stroke="#F1F5F9" stroke-width="1"/>';
  });
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" ' +
    'aria-label="Income versus spending for the last three months">' + legend + grid + bars +
    '<line x1="' + padLeft + '" y1="' + (padTop + chartH) + '" x2="' + (W - padRight) +
    '" y2="' + (padTop + chartH) + '" stroke="#E2E8F0" stroke-width="1"/></svg>';
}

// Donut chart: one slice per category, sized by amount spent.
// Returns the SVG plus a legend list the caller places beside it.
export function buildDonut(slices) {
  const total = slices.reduce((s, x) => s + x.amount, 0) || 1;
  const cx = 110, cy = 110, r = 78, inner = 52;
  let angle = 0;
  let paths = "";
  slices.forEach((s) => {
    const frac = s.amount / total;
    const sweep = Math.max(frac * 360 - 1.5, 0.5);
    paths += '<path d="' + arcPath(cx, cy, r, angle, angle + sweep) +
      '" fill="none" stroke="' + s.color + '" stroke-width="26">' +
      '<title>' + s.name + ': ' + formatRupiah(s.amount) + '</title></path>';
    angle += frac * 360;
  });
  const legend = slices.map((s) => {
    const pct = ((s.amount / total) * 100).toFixed(1).replace(".", ",");
    return '<li class="legend-row"><span class="dot" style="background:' + s.color + '"></span>' +
      '<span class="legend-name">' + s.name + '</span>' +
      '<span class="legend-val">' + formatRupiah(s.amount) + ' · ' + pct + '%</span></li>';
  }).join("");
  return '<div class="donut-wrap">' +
    '<svg viewBox="0 0 220 220" width="220" height="220" role="img" ' +
    'aria-label="Spending by category donut chart">' + paths +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + inner + '" fill="#FFFFFF"/>' +
    '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="13" fill="#64748B">Total spent</text>' +
    '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#0F172A">' +
    formatRupiahShort(total) + '</text></svg>' +
    '<ul class="legend">' + legend + '</ul></div>';
}

// Horizontal progress bar. Colour is emerald until 90%, amber at 90–99%,
// rose at 100% or more — the same rule the category rows use.
export function progressBar(pct, opts = {}) {
  const p = Math.max(0, Math.min(100, pct));
  const color = opts.color || (p >= 100 ? "#E11D48" : p >= 90 ? "#D97706" : "#059669");
  const height = opts.height || 8;
  return '<div class="bar" style="height:' + height + 'px" role="progressbar" ' +
    'aria-valuenow="' + Math.round(p) + '" aria-valuemin="0" aria-valuemax="100">' +
    '<div class="bar-fill" style="width:' + p.toFixed(1) + '%;background:' + color + '"></div></div>';
}

// Small inline SVG icons used across the views (16–20 px strokes).
export function icon(name) {
  const paths = {
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 3h2l2.6 12.4a1 1 0 0 0 1 .6h8.9a1 1 0 0 0 1-.8L20 7H6"/>',
    alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4"/><circle cx="12" cy="17" r="0.5"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  };
  const inner = paths[name] || paths.chart;
  return '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
    'aria-hidden="true">' + inner + '</svg>';
}
