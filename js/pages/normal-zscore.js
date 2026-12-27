// js/pages/normal-zscore.js – נוסחת ציון התקן z = (x − x̄) / S (#/normal/zscore)
//
// התלמיד בוחר מה הוא מחפש (הסתברות / ערך x / ממוצע x̄ / סטיית תקן S), מכניס את שאר הנתונים,
// בוחר "לפני x" או "אחרי x", ומכניס הסתברות או אחוזים. החישוב לפי הפונקציה המדויקת
// (NormalDist.solveZScore), עם שלבי ההצבה בנוסחה, ובנוסף התשובה "לפי הטבלה" כשהיא שונה.

const PageNormalZScore = (() => {
  const { fmtP, fmtPct, fmtZ, fmtNum, math, curveSvg, parseNumber, segGroup, resultRow: row, xbar, frac } = NormalUI;
  const HIDE_CURVE_KEY = 'normalZScoreHideCurve';
  const FIELD_ORDER = ['x', 'mu', 'sigma', 'p'];
  const SYMBOL = { x: 'x', mu: 'x̄', sigma: 'S' };   // בתוך שורות מתמטיות (בלי עברית, שלא תתהפך)
  const unitOf = key => NORMAL_DIST.probUnits.find(u => u.key === key);

  const num   = v => fmtNum(v);
  const paren = v => (v < 0 ? `(${num(v)})` : num(v));   // מספר שלילי בתוך הצבה: 50 + (−1.28)·10
  const ans   = v => fmtNum(v, 2);
  const inTable = z => Math.abs(z) <= NORMAL_DIST.zTable.rowMax + 0.09;   // הטבלה המודפסת: ‎−3.49 עד 3.49                        // תשובה סופית: 2 ספרות אחרי הנקודה

  // הסתברות שנתונה בשלבים — כפי שהוקלדה (לא מעוגלת ל-4, כדי ש-0.00001 לא יוצג כ-0.0000)
  // (הסתברות זעירה — בכתיב מדעי)
  const given = p => (p < 1e-4 ? sci(p) : fmtNum(+p.toPrecision(10), 12));

  // שלבי מציאת z מתוך ההסתברות (כמו במחשבון, בלי Φ). בזנב הרחוק אין שלב "1 − p" (הוא היה מתעגל ל-1).
  function zFromPSteps(p, side, zs) {
    if (side === 'left' || p < 1e-4 || p > 1 - 1e-4) return `P(Z ${side === 'left' ? '≤' : '≥'} z) = ${given(p)}  →  z = ${zs}`;
    return `P(Z ≥ z) = ${given(p)}  →  P(Z ≤ z) = 1 − ${given(p)} = ${given(1 - p)}  →  z = ${zs}`;
  }

  // ערך מדויק של הסתברות: 7 ספרות, ובזנב הרחוק בכתיב מדעי (2.866 · 10⁻⁷).
  // המעריך ב-<sup> — לגופן Assistant אין ספרות עיליות, ותווים כמו ⁻³ יוצאים מגופנים אחרים ומתבלגנים.
  function sci(v) {
    const e = Math.floor(Math.log10(v));
    return `${(v / 10 ** e).toFixed(3)} · 10<sup>${NormalUI.minus(String(e))}</sup>`;
  }
  // p = ההסתברות, q = המשלימה שלה (מחושבת ישירות מהזנב השני, כי 1 − p מתעגל ל-0 כש-p קרוב מאוד ל-1)
  const tiny = v => (v > 0 ? sci(v) : '&lt; 10<sup>−300</sup>');
  const exactP = (p, q) => (p >= 1e-4 && q >= 1e-4 ? p.toFixed(7) : p < q ? tiny(p) : `1 − ${tiny(q)}`);
  const farTail = p => p < 5e-5 || p > 1 - 5e-5;   // מתעגל ל-0.0000 או ל-1.0000

  // v = הנתונים (מספרים), unit = איך הוזנה ההסתברות. מחזיר { z, html }.
  function result(find, v, side, unit, cfg) {
    const L = cfg.resultLabels;
    const sym = side === 'left' ? '≤' : '≥';
    const r = NormalDist.solveZScore(find, v, side);
    const t = NormalDist.solveZScore(find, v, side, true);   // "לפי הטבלה"
    const steps = [];
    let question, rows, tableLine = '', exact, note = '';

    if (find === 'p') {
      const zs = fmtNum(r.z);
      question = `P(X ${sym} ${num(v.x)})`;
      steps.push(`z = ${frac('x − x̄', 'S')} = ${frac(`${num(v.x)} − ${paren(v.mu)}`, num(v.sigma))} = ${zs}`);
      steps.push(side === 'left' || farTail(r.p)
        ? `P(X ${sym} ${num(v.x)}) = P(Z ${sym} ${zs}) = ${fmtP(r.p)}`
        : `P(X ≥ ${num(v.x)}) = P(Z ≥ ${zs}) = 1 − P(Z ≤ ${zs}) = 1 − ${fmtP(1 - r.p)} = ${fmtP(r.p)}`);
      rows = row(L.p, fmtP(r.p), 'nc-row-main') + row(L.pct, fmtPct(r.p)) + row(L.z, zs);
      if (inTable(t.z) && fmtP(t.p) !== fmtP(r.p)) tableLine = `z ≈ ${fmtZ(t.z)}  →  ${fmtP(t.p)} = ${fmtPct(t.p)}`;
      exact = exactP(r.p, NormalDist.prob(r.z, side === 'left' ? 'right' : 'left'));
      if (r.p < 5e-5) tableLine = '', note = cfg.tinyNote;
      if (r.p > 1 - 5e-5) tableLine = '', note = cfg.nearOneNote;
    } else {
      const z4 = fmtNum(r.z, 4);
      const zSub = paren(+r.z.toFixed(4));   // z כפי שמוצב בנוסחה (4 ספרות, בסוגריים אם שלילי)
      const typed = unit === 'pct' ? `${+(v.p * 100).toPrecision(12)}%` : String(+v.p.toPrecision(12));
      question = `P(X ${sym} ${find === 'x' ? 'x' : num(v.x)}) = ${typed}`;
      steps.push(zFromPSteps(v.p, side, z4));
      const answer = r[find];
      if (find === 'x')     steps.push(`x = x̄ + z·S = ${num(v.mu)} + ${zSub}·${num(v.sigma)} = ${ans(answer)}`);
      if (find === 'mu')    steps.push(`x̄ = x − z·S = ${num(v.x)} − ${zSub}·${num(v.sigma)} = ${ans(answer)}`);
      if (find === 'sigma') steps.push(`S = ${frac('x − x̄', 'z')} = ${frac(`${num(v.x)} − ${paren(v.mu)}`, zSub)} = ${ans(answer)}`);
      rows = row(L[find], ans(answer), 'nc-row-main') + row(L.z, fmtZ(r.z, 2));
      if (!t.error && inTable(t.z) && ans(t[find]) !== ans(answer)) tableLine = `z ≈ ${fmtZ(t.z)}  →  ${SYMBOL[find]} = ${ans(t[find])}`;
      exact = `${num(answer)}  (z = ${fmtZ(r.z, 6)})`;
    }

    return {
      z: r.z,
      html: xbar(`
        <div class="nc-question">${math(question)}</div>
        <div class="nc-rows">${rows}</div>
        <div class="nc-steps nz-steps">${steps.map(s => `<div>${math(s)}</div>`).join('')}</div>
        ${note ? `<div class="nc-meta">${note}</div>` : ''}
        ${tableLine ? `<div class="nc-meta">${cfg.tableNote} ${math(tableLine)}</div>` : ''}
        <div class="nc-meta">${cfg.exactNote} ${math(exact)}</div>
        ${NormalUI.resultCurve(curveSvg(r.z, { side, zText: fmtZ(r.z, 2), legend: 'p' }))}`),
    };
  }

  function fieldHtml(key, f, cfg) {
    return `
      <label class="nc-field nz-field" data-field="${key}">
        <span class="nz-field-label">${f.label}</span>
        <div class="nc-input-row">
          <input type="text" inputmode="decimal" dir="ltr" autocomplete="off" data-input="${key}" placeholder="${f.hint}">
          ${f.signed ? `<button type="button" class="nc-sign-btn" data-sign="${key}" title="${cfg.signButtonTitle}" aria-label="${cfg.signButtonTitle}">±</button>` : ''}
        </div>
      </label>`;
  }

  function render(el) {
    const cfg = NORMAL_DIST.zscore;
    const state = { find: 'p', side: 'left', unit: 'prob' };
    // שדה ההסתברות: התווית והדוגמה מתחלפות לפי היחידה (ב-sync)
    const fields = { ...cfg.fields, p: { label: '', hint: '' } };

    el.classList.add('layout-compact', 'layout-fill');
    el.innerHTML = xbar(`
      <div class="nz-head">
        <h1 class="section-title nc-title">${cfg.title}</h1>
        <div class="nz-formula" dir="ltr">z = ${frac('x − x̄', 'S')}</div>
      </div>

      <div class="nc-calc nz-calc">
        <div class="nc-inputs">
          <div class="nc-controls">
            <div class="nc-group nz-find"><div class="nc-group-label">${cfg.groupLabels.find}</div>${segGroup('find', cfg.finds, state.find)}</div>
            <div class="nc-group"><div class="nc-group-label">${cfg.groupLabels.side}</div>${segGroup('side', cfg.sides, state.side)}</div>
            <div class="nc-group" id="nz-unit" hidden><div class="nc-group-label">${cfg.groupLabels.unit}</div>${segGroup('unit', NORMAL_DIST.probUnits, state.unit)}</div>
          </div>
          <div class="nz-fields">
            ${FIELD_ORDER.map(k => fieldHtml(k, fields[k], cfg)).join('')}
          </div>
          <div class="zt-note nc-error" id="nz-error" hidden></div>
          <button type="button" class="nc-calc-btn nz-calc-btn" id="nz-calc">${cfg.calcButton}</button>
        </div>
        <div class="nc-output" hidden>
          <div class="nc-result" id="nz-result" aria-live="polite"></div>
          ${NormalUI.curveToggleButton()}
        </div>
      </div>
    `);

    const calcEl = el.querySelector('.nc-calc');
    const outputEl = el.querySelector('.nc-output');
    const resultEl = el.querySelector('#nz-result');
    const errorEl = el.querySelector('#nz-error');
    const unitEl = el.querySelector('#nz-unit');
    const inputOf = key => el.querySelector(`[data-input="${key}"]`);
    const fieldEl = key => el.querySelector(`.nz-field[data-field="${key}"]`);
    const labelOf = key => (key === 'p' ? unitOf(state.unit).label : cfg.fields[key].label);

    // מסתיר את שדה הנעלם; יחידת ההסתברות רלוונטית רק כשההסתברות נתונה
    function sync() {
      FIELD_ORDER.forEach(k => { fieldEl(k).hidden = k === state.find; });
      unitEl.hidden = state.find === 'p';
      const u = unitOf(state.unit);
      fieldEl('p').querySelector('.nz-field-label').textContent = u.label;
      inputOf('p').placeholder = u.hint;
    }

    const applyCurve = NormalUI.bindCurveToggle(outputEl, HIDE_CURVE_KEY);   // "הסתר/הצג שרטוט"

    function clearResult() {
      resultEl.innerHTML = '';
      outputEl.hidden = true;
      calcEl.classList.remove('has-result');
      errorEl.hidden = true;
    }

    function showError(msg) {
      clearResult();
      errorEl.innerHTML = xbar(msg);
      errorEl.hidden = false;
    }

    function calculate() {
      const v = {};
      for (const k of FIELD_ORDER.filter(k => k !== state.find)) {
        const n = parseNumber(inputOf(k).value);
        if (n === null) return showError(cfg.errors.number.replace('{field}', labelOf(k)));
        v[k] = n;
      }
      if ('sigma' in v && !(v.sigma > 0)) return showError(cfg.errors.sigma);
      if ('p' in v) {
        if (state.unit === 'pct') v.p = +(v.p / 100).toPrecision(12);
        if (!(v.p > 0 && v.p < 1)) return showError(unitOf(state.unit).error);
      }
      const check = NormalDist.solveZScore(state.find, v, state.side);
      if (check.error) return showError(cfg.errors[check.error]);

      resultEl.innerHTML = result(state.find, v, state.side, state.unit, cfg).html;
      applyCurve();
      outputEl.hidden = false;
      calcEl.classList.add('has-result');
      errorEl.hidden = true;
      if (window.matchMedia('(max-width: 700px)').matches) {   // בטלפון התוצאה מתחת — גוללים אליה
        document.activeElement?.blur();
        outputEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    NormalUI.bindSegGroups(el, state, name => {
      if (name === 'unit') inputOf('p').value = '';   // החלפת יחידה מאפסת את שדה ההסתברות
      sync();
      clearResult();
    });

    el.querySelectorAll('[data-input]').forEach(input => {
      input.addEventListener('input', clearResult);
      input.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
    });
    el.querySelectorAll('[data-sign]').forEach(btn => btn.addEventListener('click', () => {
      const input = inputOf(btn.dataset.sign);
      input.value = NormalUI.flipSign(input.value);
      clearResult();
      input.focus();
    }));
    el.querySelector('#nz-calc').addEventListener('click', calculate);

    sync();
    clearResult();
  }

  return { render, result };
})();
