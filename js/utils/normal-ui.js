// js/utils/normal-ui.js – רכיבי תצוגה משותפים לנושא "התפלגות נורמלית"
// (עקומת פעמון עם שטח צבוע, עיצוב מספרים, פענוח קלט מספרי)

const NormalUI = (() => {
  const W = 520, H = 250, X_MIN = -3.6, X_MAX = 3.6;
  const PAD_X = 24, BASE_Y = 200, PEAK_H = 150;
  const PEAK = NormalDist.pdf(0);
  const px = x => PAD_X + (x - X_MIN) / (X_MAX - X_MIN) * (W - 2 * PAD_X);
  const py = x => BASE_Y - NormalDist.pdf(x) / PEAK * PEAK_H;

  // מינוס טיפוגרפי (−) במקום מקף
  const minus = s => String(s).replace(/-/g, '−');

  const fmtP   = p => p.toFixed(4);
  const fmtPct = p => (p * 100).toFixed(2) + '%';
  const fmtZ   = (z, digits = 2) => minus(z.toFixed(digits));

  // מחרוזת מתמטית מבודדת משמאל לימין בתוך טקסט עברי
  const math = s => `<span class="zt-math" dir="ltr">${s}</span>`;

  // "1.96", "‎−1.96", "1,96" → מספר; אחרת null
  function parseNumber(s) {
    const t = String(s).trim().replace(/[−–]/g, '-').replace(',', '.').replace(/%$/, '');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
    return parseFloat(t);
  }

  function curvePoints(from, to, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const x = from + (to - from) * i / steps;
      pts.push(`${px(x).toFixed(1)},${py(x).toFixed(1)}`);
    }
    return pts;
  }

  // side: 'left' צובע P(Z ≤ z), 'right' צובע P(Z ≥ z)
  // zText: טקסט התווית מתחת לקו (ברירת מחדל: 2 ספרות, או 3 כשיש ספרה שלישית, כמו 1.645; '' = רק "z")
  function curveSvg(z, { side = 'left', zText } = {}) {
    const zc = Math.max(X_MIN, Math.min(X_MAX, z));
    const curve = curvePoints(X_MIN, X_MAX, 160).join(' ');
    const [from, to] = side === 'left' ? [X_MIN, zc] : [zc, X_MAX];
    const area = to > from
      ? `<polygon class="zt-area" points="${px(from).toFixed(1)},${BASE_Y} ${curvePoints(from, to, 120).join(' ')} ${px(to).toFixed(1)},${BASE_Y}"/>`
      : '';
    const ticks = [-3, -2, -1, 0, 1, 2, 3].map(t => `
      <line x1="${px(t)}" y1="${BASE_Y}" x2="${px(t)}" y2="${BASE_Y + 6}" class="zt-axis"/>
      <text x="${px(t)}" y="${BASE_Y + 22}" class="zt-tick">${minus(t)}</text>`).join('');
    const phi = NormalDist.cdf(z);
    const digits = Math.abs(z * 100 - Math.round(z * 100)) > 1e-6 ? 3 : 2;
    const label = zText ?? fmtZ(z, digits);
    const leftCls  = side === 'left'  ? 'zt-legend-on' : 'zt-legend-off';
    const rightCls = side === 'right' ? 'zt-legend-on' : 'zt-legend-off';
    return `
      <svg viewBox="0 0 ${W} ${H}" class="zt-svg" direction="ltr" role="img" aria-label="עקומת הפעמון עם השטח הצבוע">
        ${area}
        <polyline class="zt-curve" points="${curve}"/>
        <line x1="${PAD_X}" y1="${BASE_Y}" x2="${W - PAD_X}" y2="${BASE_Y}" class="zt-axis"/>
        ${ticks}
        <line x1="${px(zc)}" y1="${BASE_Y}" x2="${px(zc)}" y2="${(py(zc) - 14).toFixed(1)}" class="zt-zline"/>
        <text x="${px(zc)}" y="${BASE_Y + 44}" class="zt-zlabel">${label === '' ? 'z' : `z = ${label}`}</text>
        <text x="${PAD_X}" y="26" class="zt-legend zt-legend-left ${leftCls}">Φ(z) = ${fmtP(phi)}</text>
        <text x="${W - PAD_X}" y="26" class="zt-legend zt-legend-right ${rightCls}">1 − Φ(z) = ${fmtP(1 - phi)}</text>
      </svg>`;
  }

  return { curveSvg, parseNumber, fmtP, fmtPct, fmtZ, math, minus };
})();
