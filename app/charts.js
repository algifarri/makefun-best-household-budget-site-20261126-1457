// Dompet Mahesa — small SVG chart helpers.
// One job: turn numbers into inline SVG (donut, bars, line) with no library
// and no network. Every chart is drawn from the site's own data, so the
// numbers on screen and the numbers in the chart always agree.

function polar(cx, cy, radius, angleDeg) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

// One ring segment of a donut: outer arc clockwise, straight edge in,
// inner arc back counter-clockwise, straight edge out.
function donutSlice(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const [x0, y0] = polar(cx, cy, rOuter, startAngle);
  const [x1, y1] = polar(cx, cy, rOuter, endAngle);
  const [x2, y2] = polar(cx, cy, rInner, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  const fmt = (n) => n.toFixed(1);
  return `M ${fmt(x0)} ${fmt(y0)} A ${rOuter} ${rOuter} 0 ${large} 1 ${fmt(x1)} ${fmt(y1)} L ${fmt(x2)} ${fmt(y2)} A ${rInner} ${rInner} 0 ${large} 0 ${fmt(x3)} ${fmt(y3)} Z`;
}

// Donut of spending by category. slices: [{label, value, color}].
export function donutChart(slices, size = 220) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - 6;
  const inner = outer - 30;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Belum ada pengeluaran"><circle cx="${cx}" cy="${cy}" r="${(outer + inner) / 2}" fill="none" stroke="#e5e0d5" stroke-width="30"/><text x="${cx}" y="${cy}" text-anchor="middle" font-size="13" fill="#6b7280">Belum ada data</text></svg>`;
  }
  let angle = 0;
  const parts = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / total) * 360;
      const start = angle;
      angle += sweep;
      const end = angle;
      // A hairline gap between slices so the chart reads cleanly.
      const gap = 1.2;
      return `<path d="${donutSlice(cx, cy, outer, inner, start + gap / 2, end - gap / 2)}" fill="${s.color}"><title>${s.label}: ${s.value.toLocaleString('id-ID')}</title></path>`;
    })
    .join('');
  const biggest = slices.reduce((a, b) => (b.value > a.value ? b : a), slices[0]);
  const pct = Math.round((biggest.value / total) * 100);
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Pengeluaran per kategori"><g>${parts}</g><text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="15" font-weight="700" fill="#1f2937">${biggest.label}</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="20" font-weight="800" fill="#1f2937">${pct}%</text><text x="${cx}" y="${cy + 32}" text-anchor="middle" font-size="11" fill="#6b7280">dari total belanja</text></svg>`;
}

// Vertical bars. values: [{label, value}], highlightIndex marks one bar.
export function barChart(values, options = {}) {
  const width = options.width || 560;
  const height = options.height || 200;
  const max = Math.max(...values.map((v) => v.value), 1);
  const padLeft = 8;
  const padBottom = 26;
  const padTop = 26;
  const slot = (width - padLeft * 2) / values.length;
  const barWidth = Math.min(46, slot * 0.62);
  const bars = values
    .map((v, i) => {
      const barHeight = Math.max(3, ((height - padTop - padBottom) * v.value) / max);
      const x = padLeft + slot * i + (slot - barWidth) / 2;
      const y = height - padBottom - barHeight;
      const fill = i === options.highlightIndex ? '#2e7d5b' : '#9db8a8';
      const label = options.format ? options.format(v.value) : String(v.value);
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth}" height="${barHeight.toFixed(1)}" rx="4" fill="${fill}"><title>${v.label}: ${label}</title></rect><text x="${(x + barWidth / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#374151">${label}</text><text x="${(x + barWidth / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6b7280">${v.label}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik batang">${bars}</svg>`;
}

// Simple line chart with dots. values: [{label, value}].
export function lineChart(values, options = {}) {
  const width = options.width || 560;
  const height = options.height || 200;
  const max = Math.max(...values.map((v) => v.value), 1);
  const min = Math.min(...values.map((v) => v.value), 0);
  const padLeft = 12;
  const padRight = 12;
  const padTop = 24;
  const padBottom = 26;
  const span = max - min || 1;
  const point = (i, v) => {
    const x = padLeft + ((width - padLeft - padRight) * i) / (values.length - 1 || 1);
    const y = padTop + ((height - padTop - padBottom) * (max - v.value)) / span;
    return [x, y];
  };
  const line = values.map((v, i) => point(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const dots = values
    .map((v, i) => {
      const [x, y] = point(i, v);
      const label = options.format ? options.format(v.value) : String(v.value);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#2e7d5b" stroke="#fff" stroke-width="2"><title>${v.label}: ${label}</title></circle><text x="${x.toFixed(1)}" y="${(y - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#374151">${label}</text><text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6b7280">${v.label}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik garis"><polyline points="${line}" fill="none" stroke="#2e7d5b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}</svg>`;
}

// Horizontal progress bar used by budgets and goals. Returns HTML, not SVG.
export function progressBar(percent, color) {
  const safe = Math.max(0, Math.min(100, percent));
  return `<div class="bar" role="progressbar" aria-valuenow="${Math.round(safe)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${safe}%;background:${color}"></span></div>`;
}
