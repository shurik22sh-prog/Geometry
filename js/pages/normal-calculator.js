// js/pages/normal-calculator.js – מחשבון הסתברויות (#/normal/calculator)
//
// מחשב לפי הפונקציה עצמה (NormalDist.prob / zFor), לא לפי הטבלה המעוגלת.
// תוצאה מוצגת תמיד גם כהסתברות וגם באחוזים, ועם ערך לא-מעוגל לצורך בדיקה.

const PageNormalCalculator = (() => {
  const { fmtP, fmtPct, fmtZ, math, curveSvg, parseNumber } = NormalUI;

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

  // ── z → הסתברות ──
  function z2p(z, side) {
    const p = NormalDist.prob(z, side);
    const phi = NormalDist.cdf(z);
    const zs = NormalUI.minus(String(z));   // כפי שהוקלד: 1.96, 1.645, −0.5
    const sym = side === 'left' ? '≤' : '≥';
    const other = side === 'left' ? '≥' : '≤';
    const steps = side === 'left'
      ? `${math(`P(Z ≤ ${zs}) = Φ(${zs}) = ${fmtP(p)}`)}`
      : `${math(`P(Z ≥ ${zs}) = 1 − Φ(${zs}) = 1 − ${fmtP(phi)} = ${fmtP(p)}`)}`;
    return {
      z, zText: zs,
      html: `
        <div class="nc-answer">${math(`P(Z ${sym} ${zs}) = ${fmtP(p)}`)}</div>
        <div class="nc-answer nc-answer-pct">${math(`= ${fmtPct(p)}`)}</div>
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
    const given = unit === 'pct'
      ? `<div class="nc-meta">${math(`${+(p * 100).toPrecision(12)}% = ${p}`)}</div>`
      : '';
    const steps = side === 'left'
      ? `${math(`Φ(z) = ${fmtP(p)}  →  z = ${zs}`)}`
      : `${math(`P(Z ≥ z) = ${fmtP(p)}  →  Φ(z) = 1 − ${fmtP(p)} = ${fmtP(1 - p)}  →  z = ${zs}`)}`;
    return {
      z, zText: zs,
      html: `
        <div class="nc-answer">${math(`z = ${zs}`)}</div>
        ${given}
        ${between}
        <div class="nc-steps">${steps}</div>
        <div class="nc-meta">בדיקה: ${math(`P(Z ${sym} ${zs}) = ${fmtP(check)} = ${fmtPct(check)}`)}</div>
        <div class="nc-meta">ללא עיגול: ${math(`z = ${fmtZ(z, 6)}`)}</div>`,
    };
  }

  function render(el) {
    const cfg = NORMAL_DIST.calculator;
    const state = { mode: 'z2p', side: 'left', unit: 'prob' };

    el.innerHTML = `
      <h1 class="section-title">${cfg.title}</h1>
      <p class="section-subtitle">${Parser.parseText(cfg.intro)}</p>

      <div class="zt-top">
        <div class="zt-curve-box" id="nc-curve"></div>
        <div class="zt-panel">
          ${segGroup('mode', cfg.modes, state.mode)}
          ${segGroup('side', cfg.sides, state.side)}
          <div id="nc-units" hidden>${segGroup('unit', cfg.units, state.unit)}</div>
          <label class="zt-field">
            <span id="nc-input-label">${cfg.zLabel}</span>
            <input id="nc-input" type="text" inputmode="decimal" dir="ltr" autocomplete="off" placeholder="${cfg.zHint}">
          </label>
          <div class="zt-result nc-result" id="nc-result" aria-live="polite"></div>
        </div>
      </div>
    `;

    const curveEl  = el.querySelector('#nc-curve');
    const resultEl = el.querySelector('#nc-result');
    const input    = el.querySelector('#nc-input');
    const label    = el.querySelector('#nc-input-label');
    const unitsEl  = el.querySelector('#nc-units');

    function syncInputLabel() {
      unitsEl.hidden = state.mode !== 'p2z';
      if (state.mode === 'z2p') {
        label.textContent = cfg.zLabel;
        input.placeholder = cfg.zHint;
      } else {
        const u = cfg.units.find(x => x.key === state.unit);
        label.textContent = u.label;
        input.placeholder = u.hint;
      }
    }

    function update() {
      const v = parseNumber(input.value);
      let r = null, error = null;

      if (input.value.trim() === '') {
        r = null;
      } else if (v === null) {
        error = state.mode === 'z2p' ? cfg.errors.z : cfg.errors[state.unit];
      } else if (state.mode === 'z2p') {
        r = z2p(v, state.side);
      } else {
        const p = state.unit === 'pct' ? +(v / 100).toPrecision(12) : v;
        if (p <= 0 || p >= 1) error = cfg.errors[state.unit];
        else r = p2z(p, state.side, state.unit);
      }

      curveEl.innerHTML = curveSvg(r ? r.z : 0, { side: state.side, zText: r ? r.zText : '' });
      resultEl.innerHTML = error ? `<div class="zt-note nc-error">${error}</div>` : (r ? r.html : '');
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
        update();
        input.focus();
      });
    });

    input.addEventListener('input', update);

    syncInputLabel();
    update();
  }

  return { render, z2p, p2z };
})();
