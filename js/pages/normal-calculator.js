// js/pages/normal-calculator.js – מחשבון הסתברויות (#/normal/calculator)
//
// מחשב לפי הפונקציה עצמה (NormalDist.prob / zFor), לא לפי הטבלה המעוגלת.
// תוצאה מוצגת תמיד גם כהסתברות וגם באחוזים, ועם ערך לא-מעוגל לצורך בדיקה.

const PageNormalCalculator = (() => {
  const { fmtP, fmtPct, fmtZ, math, curveSvg, parseNumber } = NormalUI;
  const HIDE_CURVE_KEY = 'normalCalcHideCurve';

  function segGroup(name, options, active) {
    return `
      <div class="nc-seg" role="radiogroup" data-group="${name}">
        ${options.map(o => `
          <button type="button" class="nc-seg-btn${o.key === active ? ' active' : ''}"
                  role="radio" aria-checked="${o.key === active}" data-key="${o.key}">
            ${o.label}${o.formula ? `<span class="nc-seg-formula" dir="ltr">${o.formula}</span>` : ''}
          </button>`).join('')}
      </div>`;
  }

  // שורת תוצאה: תווית מימין, ערך גדול משמאל
  const row = (label, value, cls = '') =>
    `<div class="nc-row ${cls}"><span class="nc-row-label">${label}</span><span class="nc-row-value" dir="ltr">${value}</span></div>`;

  // ── z → הסתברות ──
  function z2p(z, side) {
    const p = NormalDist.prob(z, side);
    const phi = NormalDist.cdf(z);
    const zs = NormalUI.minus(String(z));   // כפי שהוקלד: 1.96, 1.645, −0.5
    const sym = side === 'left' ? '≤' : '≥';
    const other = side === 'left' ? '≥' : '≤';
    const steps = side === 'left'
      ? `${math(`P(Z ≤ ${zs}) = ${fmtP(p)}`)}`
      : `${math(`P(Z ≥ ${zs}) = 1 − P(Z ≤ ${zs}) = 1 − ${fmtP(phi)} = ${fmtP(p)}`)}`;
    return {
      z, zText: zs,
      html: `
        <div class="nc-question">${math(`P(Z ${sym} ${zs})`)}</div>
        <div class="nc-rows">
          ${row('הסתברות', fmtP(p))}
          ${row('אחוזים', fmtPct(p))}
        </div>
        <div class="nc-steps">${steps}</div>
        <div class="nc-meta">השטח המשלים: ${math(`P(Z ${other} ${zs}) = ${fmtP(1 - p)} = ${fmtPct(1 - p)}`)}</div>
        <div class="nc-meta">ללא עיגול: ${math(p.toFixed(7))}</div>`,
    };
  }

  // ── הסתברות → z ──
  function p2z(p, side, unit) {
    const z = NormalDist.zFor(p, side);
    const zs = fmtZ(z, 2);
    const sym = side === 'left' ? '≤' : '≥';
    const check = NormalDist.prob(Math.round(z * 100) / 100, side);
    // z שנופל בדיוק בין שני תאים בטבלה (כמו 1.6449): בבית הספר נהוג לקחת את הממוצע, 1.645
    const frac = Math.abs(z) * 100 - Math.floor(Math.abs(z) * 100);
    const lo = Math.floor(Math.abs(z) * 100) / 100, sgn = z < 0 ? -1 : 1;
    const between = frac >= 0.4 && frac <= 0.6
      ? `<div class="nc-meta">בטבלה הערך נופל בין ${math(fmtZ(sgn * lo, 2))} ל-${math(fmtZ(sgn * (lo + 0.01), 2))}, ולכן נהוג לרשום ${math(`z ≈ ${fmtZ(sgn * (lo + 0.005), 3)}`)}.</div>`
      : '';
    const steps = side === 'left'
      ? `${math(`P(Z ≤ z) = ${fmtP(p)}  →  z = ${zs}`)}`
      : `${math(`P(Z ≥ z) = ${fmtP(p)}  →  P(Z ≤ z) = 1 − ${fmtP(p)} = ${fmtP(1 - p)}  →  z = ${zs}`)}`;
    return {
      z, zText: zs,
      html: `
        <div class="nc-question">${math(`P(Z ${sym} z) = ${unit === 'pct' ? +(p * 100).toPrecision(12) + '%' : p}`)}</div>
        <div class="nc-rows">
          ${row('ציון תקן z', zs, 'nc-row-main')}
          ${row('הסתברות', fmtP(p))}
          ${row('אחוזים', fmtPct(p))}
        </div>
        ${between}
        <div class="nc-steps">${steps}</div>
        <div class="nc-meta">בדיקה: ${math(`P(Z ${sym} ${zs}) = ${fmtP(check)} = ${fmtPct(check)}`)}</div>
        <div class="nc-meta">ללא עיגול: ${math(`z = ${fmtZ(z, 6)}`)}</div>`,
    };
  }

  function render(el) {
    const cfg = NORMAL_DIST.calculator;
    const state = { mode: 'z2p', side: 'left', unit: 'prob' };

    el.classList.add('layout-compact', 'layout-fill');   // המחשבון ממלא את כל המסך (מחשב וטלפון)
    el.innerHTML = `
      <h1 class="section-title nc-title">${cfg.title}</h1>

      <div class="nc-calc">
        <div class="nc-inputs">
          <div class="nc-controls">
            <div class="nc-group"><div class="nc-group-label">${cfg.groupLabels.mode}</div>${segGroup('mode', cfg.modes, state.mode)}</div>
            <div class="nc-group" id="nc-units" hidden><div class="nc-group-label">${cfg.groupLabels.unit}</div>${segGroup('unit', cfg.units, state.unit)}</div>
            <div class="nc-group"><div class="nc-group-label">${cfg.groupLabels.side}</div>${segGroup('side', cfg.sides, state.side)}</div>
          </div>
          <label class="nc-field">
            <span id="nc-input-label">${cfg.zLabel}</span>
            <div class="nc-input-row">
              <input id="nc-input" type="text" inputmode="decimal" dir="ltr" autocomplete="off" placeholder="${cfg.zHint}">
              <button type="button" class="nc-sign-btn" id="nc-sign-btn" title="${cfg.signButtonTitle}" aria-label="${cfg.signButtonTitle}">±</button>
              <button type="button" class="nc-calc-btn" id="nc-calc-btn">${cfg.calcButton}</button>
            </div>
          </label>
          <div class="zt-note nc-error" id="nc-error" hidden></div>
          <div class="zt-curve-box nc-curve-box" id="nc-curve"></div>
          <button type="button" class="nc-curve-toggle" id="nc-curve-toggle" aria-controls="nc-curve"></button>
        </div>
        <div class="nc-output" hidden>
          <div class="nc-result" id="nc-result" aria-live="polite"></div>
        </div>
      </div>
    `;

    const curveEl  = el.querySelector('#nc-curve');
    const resultEl = el.querySelector('#nc-result');
    const input    = el.querySelector('#nc-input');
    const label    = el.querySelector('#nc-input-label');
    const unitsEl  = el.querySelector('#nc-units');
    const calcBtn  = el.querySelector('#nc-calc-btn');
    const errorEl  = el.querySelector('#nc-error');
    const signBtn  = el.querySelector('#nc-sign-btn');
    const outputEl = el.querySelector('.nc-output');
    const calcEl   = el.querySelector('.nc-calc');
    const toggleEl = el.querySelector('#nc-curve-toggle');

    // השרטוט הוא תוספת: אפשר להסתיר אותו, והמחשבון תופס את כל הגובה. הבחירה נשמרת בדפדפן.
    function setCurveHidden(hidden) {
      curveEl.hidden = hidden;
      calcEl.classList.toggle('curve-hidden', hidden);
      toggleEl.textContent = hidden ? cfg.showCurve : cfg.hideCurve;
      toggleEl.setAttribute('aria-expanded', String(!hidden));
      try { localStorage.setItem(HIDE_CURVE_KEY, hidden ? '1' : '0'); } catch { /* storage blocked — choice just isn't kept */ }
    }
    function readCurveHidden() {
      try { return localStorage.getItem(HIDE_CURVE_KEY) === '1'; } catch { return false; }
    }

    function syncInputLabel() {
      unitsEl.hidden = state.mode !== 'p2z';
      signBtn.hidden = state.mode !== 'z2p';   // ± רק ל-z (במקלדת המספרים בטלפון אין מינוס)
      if (state.mode === 'z2p') {
        label.textContent = cfg.zLabel;
        input.placeholder = cfg.zHint;
      } else {
        const u = cfg.units.find(x => x.key === state.unit);
        label.textContent = u.label;
        input.placeholder = u.hint;
      }
    }

    // כל שינוי בקלט או בבחירות מנקה את התוצאה — היא מופיעה רק אחרי לחיצה על "חשב".
    // בלי תוצאה עמודת התוצאה מוסתרת, והמחשבון תופס את כל הרוחב.
    function clearResult() {
      curveEl.innerHTML = curveSvg(0, { side: state.side, zText: '', legend: 'p' });
      resultEl.innerHTML = '';
      outputEl.hidden = true;
      calcEl.classList.remove('has-result');
      errorEl.hidden = true;
    }

    function calculate() {
      const v = parseNumber(input.value);
      let r = null, error = null;

      if (input.value.trim() === '' || v === null) {
        error = state.mode === 'z2p' ? cfg.errors.z : cfg.errors[state.unit];
      } else if (state.mode === 'z2p') {
        r = z2p(v, state.side);
      } else {
        const p = state.unit === 'pct' ? +(v / 100).toPrecision(12) : v;
        if (p <= 0 || p >= 1) error = cfg.errors[state.unit];
        else r = p2z(p, state.side, state.unit);
      }

      if (error) {
        clearResult();
        errorEl.textContent = error;
        errorEl.hidden = false;
        return;
      }
      curveEl.innerHTML = curveSvg(r.z, { side: state.side, zText: r.zText, legend: 'p' });
      resultEl.innerHTML = r.html;
      outputEl.hidden = false;
      calcEl.classList.add('has-result');
      errorEl.hidden = true;
      // בטלפון התוצאה נמצאת מתחת למחשבון — גוללים אליה
      if (window.matchMedia('(max-width: 700px)').matches) {
        input.blur();
        outputEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    el.querySelectorAll('.nc-seg').forEach(group => {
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
        if (name !== 'side') input.value = '';   // החלפת סוג הקלט מאפסת את השדה
        syncInputLabel();
        clearResult();
        input.focus();
      });
    });

    input.addEventListener('input', clearResult);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
    calcBtn.addEventListener('click', calculate);
    signBtn.addEventListener('click', () => {
      const t = input.value.trim();
      input.value = /^[-−–]/.test(t) ? t.replace(/^[-−–]\s*/, '') : '-' + t;
      clearResult();
      input.focus();
    });

    toggleEl.addEventListener('click', () => setCurveHidden(!curveEl.hidden));

    syncInputLabel();
    setCurveHidden(readCurveHidden());
    clearResult();
  }

  return { render, z2p, p2z };
})();
