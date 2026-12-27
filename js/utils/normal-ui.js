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

  // מספר כללי (ממוצע, סטיית תקן, ערך): עד 4 ספרות אחרי הנקודה, בלי אפסים מיותרים
  const fmtNum = (v, digits = 4) => minus(String(+v.toFixed(digits)));

  // מחרוזת מתמטית מבודדת משמאל לימין בתוך טקסט עברי
  const math = s => `<span class="zt-math" dir="ltr">${s}</span>`;
  // x̄ (תו גג מצורף) קצר מדי בגופן — מוחלף בתצוגה ב-x עם קו מצויר מעליו (.xbar)
  // הרווח שלפניו הופך לרווח לא-שביר, כדי ש"ממוצע x̄" לא יישבר לשתי שורות
  const xbar = html => html.replace(/( ?)x\u0304/g, (_, sp) => `${sp ? '&nbsp;' : ''}<span class="xbar">x</span>`);
  // שבר אנכי בתוך שורת מתמטיקה
  const frac = (num, den) => `<span class="nz-frac"><span>${num}</span><span>${den}</span></span>`;

  // ── שרטוט הפעמון בכרטיס התוצאה (מחשבון ונוסחת ציון התקן) ──
  // resultCurve: השרטוט בסוף התוצאה; curveToggleButton: כפתור "הסתר/הצג שרטוט" בפינה השמאלית-תחתונה של הכרטיס.
  const resultCurve = svg => `<div class="nc-result-curve">${svg}</div>`;
  const curveToggleButton = () => `<button type="button" class="nc-curve-toggle"></button>`;
  // מחבר את הכפתור שבתוך outputEl; הבחירה נשמרת בדפדפן תחת storageKey.
  // מחזיר apply() — לקרוא אחרי כל הצגת תוצאה חדשה.
  function bindCurveToggle(outputEl, storageKey) {
    const btn = outputEl.querySelector('.nc-curve-toggle');
    let hidden = false;
    try { hidden = localStorage.getItem(storageKey) === '1'; } catch { /* storage blocked */ }
    function apply() {
      const curve = outputEl.querySelector('.nc-result-curve');
      if (curve) curve.hidden = hidden;
      outputEl.classList.toggle('curve-off', hidden);   // בלי שרטוט הכרטיס מתכווץ לתוכן — בלי שטח לבן ריק
      btn.textContent = hidden ? NORMAL_DIST.curveToggle.show : NORMAL_DIST.curveToggle.hide;
      btn.setAttribute('aria-expanded', String(!hidden));
    }
    btn.addEventListener('click', () => {
      hidden = !hidden;
      try { localStorage.setItem(storageKey, hidden ? '1' : '0'); } catch { /* choice just isn't kept */ }
      apply();
    });
    apply();
    return apply;
  }

  // ── רכיבי טופס משותפים (מחשבון ונוסחת ציון התקן) ──
  // קבוצת כפתורי בחירה; options = [{ key, label, formula? }]
  function segGroup(name, options, active) {
    return `
      <div class="nc-seg" role="radiogroup" data-group="${name}">
        ${options.map(o => `
          <button type="button" class="nc-seg-btn${o.key === active ? ' active' : ''}"
                  role="radio" aria-checked="${o.key === active}" data-key="${o.key}">
            <span>${o.label}</span>${o.formula ? `<span class="nc-seg-formula" dir="ltr">${o.formula}</span>` : ''}
          </button>`).join('')}
      </div>`;
  }

  // מחבר את כל קבוצות הבחירה בתוך root: מעדכן state[name] ואת הסימון, וקורא ל-onChange(name) רק כשמשהו השתנה
  function bindSegGroups(root, state, onChange) {
    root.querySelectorAll('.nc-seg').forEach(group => {
      group.addEventListener('click', e => {
        const btn = e.target.closest('.nc-seg-btn');
        if (!btn) return;
        const name = group.dataset.group;
        if (state[name] === btn.dataset.key) return;
        state[name] = btn.dataset.key;
        group.querySelectorAll('.nc-seg-btn').forEach(b => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-checked', on);
        });
        onChange(name);
      });
    });
  }

  // שורת תוצאה: תווית מימין, ערך גדול משמאל
  const resultRow = (label, value, cls = '') =>
    `<div class="nc-row ${cls}"><span class="nc-row-label">${label}</span><span class="nc-row-value" dir="ltr">${value}</span></div>`;

  // כפתור ± (במקלדת המספרים בטלפון אין מינוס): מוסיף או מוריד מינוס בתחילת הקלט
  function flipSign(s) {
    const t = String(s).trim();
    return /^[-−–]/.test(t) ? t.replace(/^[-−–]\s*/, '') : '−' + t;
  }

  // "1.96", "‎−1.96", "1,96" → מספר; אחרת null
  function parseNumber(s) {
    const t = String(s).trim().replace(/[−–]/g, '-').replace(',', '.').replace(/%$/, '');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
    const n = parseFloat(t);
    return Number.isFinite(n) ? n : null;   // מספר ארוך מדי (Infinity) — לא מספר שאפשר לחשב איתו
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
  // legend: 'phi' → "Φ(z)" / "1 − Φ(z)" (טבלת Z);  'p' → "P(Z ≤ z)" / "P(Z ≥ z)" (מחשבון, בלי Φ)
  function curveSvg(z, { side = 'left', zText, legend = 'phi' } = {}) {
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
        <text x="${PAD_X}" y="26" class="zt-legend zt-legend-left ${leftCls}">${legend === 'p' ? 'P(Z ≤ z)' : 'Φ(z)'} = ${fmtP(phi)}</text>
        <text x="${W - PAD_X}" y="26" class="zt-legend zt-legend-right ${rightCls}">${legend === 'p' ? 'P(Z ≥ z)' : '1 − Φ(z)'} = ${fmtP(1 - phi)}</text>
      </svg>`;
  }

  // ── טבלת Z (משותפת לדף הטבלה ולמשחק) ──
  // cfg = NORMAL_DIST.zTable. כל תא: data-zh = z במאיות (196 ⇐ 1.96, −196 ⇐ −1.96).
  function zTableHeadRow(cfg) {
    const head = Array.from({ length: cfg.colCount }, (_, c) =>
      `<th class="zt-colhead" data-col="${c}">0.0${c}</th>`).join('');
    return `<tr><th class="zt-corner">z</th>${head}</tr>`;
  }

  // שורות הטבלה לסימן אחד: sign = 1 → 0.0 … rowMax;  sign = −1 → −0.0 … −rowMax (מאפס והלאה)
  function zTableRows(cfg, sign) {
    const rows = Math.round(cfg.rowMax / cfg.rowStep);
    return Array.from({ length: rows + 1 }, (_, r) => {
      const cells = Array.from({ length: cfg.colCount }, (_, c) => {
        const zH = sign * (r * 10 + c);
        return `<td class="zt-cell" data-zh="${zH}" data-row="${r}" data-col="${c}">${fmtP(NormalDist.tableValue(zH / 100))}</td>`;
      }).join('');
      const label = (sign < 0 ? '−' : '') + (r / 10).toFixed(1);
      return `<tr data-row="${r}"><th class="zt-rowhead" data-row="${r}" data-sign="${sign}">${label}</th>${cells}</tr>`;
    }).join('');
  }

  return {
    curveSvg, parseNumber, fmtP, fmtPct, fmtZ, fmtNum, math, minus, xbar, frac,
    segGroup, bindSegGroups, resultRow, flipSign,
    resultCurve, curveToggleButton, bindCurveToggle,
    zTableHeadRow, zTableRows,
  };
})();
