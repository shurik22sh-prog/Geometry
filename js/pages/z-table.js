// js/pages/z-table.js – טבלת Z אינטראקטיבית (#/normal/z-table)
//
// הערכים מחושבים ב-NormalDist.tableValue (Φ מעוגלת ל-4 ספרות) — זהים לטבלה המודפסת.
// שתי טבלאות: z שלילי (−3.49 … −0.00) ו-z חיובי (0.00 … 3.49), עם לשוניות למעבר ביניהן.
// z של כל תא נשמר כמספר שלם במאיות (zH = 196 ⇐ z = 1.96, zH = −196 ⇐ z = −1.96) כדי להימנע משגיאות עיגול.

const PageZTable = (() => {
  const { fmtP, math, curveSvg } = NormalUI;
  const fmtZ = zH => NormalUI.fmtZ(zH / 100);   // z במאיות → "1.96" / "−1.96"

  // ── הטבלה ── (שורות מ-NormalUI; כאן רק העטיפה עם הלשונית)
  function tableHtml(cfg, sign) {
    return `
      <div class="zt-table-wrap" dir="ltr" data-sign="${sign > 0 ? 'pos' : 'neg'}"${sign < 0 ? ' hidden' : ''}>
        <table class="zt-table">
          <thead>${NormalUI.zTableHeadRow(cfg)}</thead>
          <tbody>${NormalUI.zTableRows(cfg, sign)}</tbody>
        </table>
      </div>`;
  }

  // ── הסבר התוצאה ──
  function resultForZ(zH, cfg, maxZH) {
    const a = Math.abs(zH);
    if (a > maxZH) {
      const v = zH > 0 ? 1 : 0;
      return `<div class="zt-big">${math(`Φ(${fmtZ(zH)}) ≈ ${fmtP(v)}`)}</div>
              <div class="zt-note">הערך מחוץ לטבלה (|z| &gt; ${fmtZ(maxZH)}), ולכן השטח כמעט ${v === 1 ? 'כולו משמאל' : 'אפסי'}.</div>`;
    }
    const phi = NormalDist.tableValue(zH / 100);
    let html = `<div class="zt-big">${math(`Φ(${fmtZ(zH)}) = ${fmtP(phi)}`)}</div>
                <div class="zt-line">${math(`P(Z ≤ ${fmtZ(zH)}) = ${fmtP(phi)}`)}</div>
                <div class="zt-line">${math(`P(Z > ${fmtZ(zH)}) = 1 − ${fmtP(phi)} = ${fmtP(1 - phi)}`)}</div>`;
    if (zH < 0) {
      const phiA = NormalDist.tableValue(a / 100);
      html += `<div class="zt-note">${cfg.symmetryNote}</div>
               <div class="zt-line">${math(`Φ(${fmtZ(zH)}) = 1 − Φ(${fmtZ(a)}) = 1 − ${fmtP(phiA)} = ${fmtP(1 - phiA)}`)}</div>`;
    }
    return html;
  }

  // חיפוש הפוך: התא/ים שערכם הכי קרוב ל-p. p < 0.5 נמצא בטבלה השלילית, אחרת בחיובית.
  function closestCells(p, maxZH) {
    const t = p * 10000, sign = p < 0.5 ? -1 : 1;
    let best = Infinity, found = [];
    for (let k = 0; k <= maxZH; k++) {
      const zH = sign * k;
      const d = Math.abs(Math.round(NormalDist.cdf(zH / 100) * 10000) - t);
      if (d < best - 1e-9)                { best = d; found = [zH]; }
      else if (Math.abs(d - best) < 1e-9) found.push(zH);
    }
    return found.sort((x, y) => x - y);
  }

  function resultForP(p, cfg, maxZH) {
    const cells = closestCells(p, maxZH);
    const zVal = cells.reduce((s, c) => s + c, 0) / cells.length / 100;
    const zText = cells.length > 1 ? NormalUI.fmtZ(zVal, 3) : fmtZ(cells[0]);
    let html = `<div class="zt-big">${math(`z ≈ ${zText}`)}</div>
                <div class="zt-note">${cfg.reverseNote}</div>`;
    if (cells.length > 1) {
      html += `<div class="zt-line">${math(`Φ(${fmtZ(cells[0])}) = ${fmtP(NormalDist.tableValue(cells[0] / 100))}`)} ,
               ${math(`Φ(${fmtZ(cells[1])}) = ${fmtP(NormalDist.tableValue(cells[1] / 100))}`)}
               — ההסתברות נמצאת בדיוק באמצע, לכן לוקחים את הממוצע.</div>`;
    }
    if (p < 0.5) html += `<div class="zt-note">${cfg.negativeNote}</div>`;
    return { html, cells, z: zVal };
  }

  function render(el) {
    const cfg = NORMAL_DIST.zTable;
    const maxZH = Math.round(cfg.rowMax * 100) + cfg.colCount - 1;

    el.innerHTML = `
      <h1 class="section-title">${cfg.title}</h1>
      <p class="section-subtitle">${Parser.parseText(cfg.intro)}</p>

      <div class="zt-top">
        <div class="zt-curve-box" id="zt-curve"></div>
        <div class="zt-panel">
          <label class="zt-field">
            <span>${cfg.zInputLabel}</span>
            <input id="zt-z" type="text" inputmode="decimal" dir="ltr" autocomplete="off" placeholder="${cfg.zInputHint}">
          </label>
          <label class="zt-field">
            <span>${cfg.pInputLabel}</span>
            <input id="zt-p" type="text" inputmode="decimal" dir="ltr" autocomplete="off" placeholder="${cfg.pInputHint}">
          </label>
          <div class="zt-result" id="zt-result" aria-live="polite"></div>
        </div>
      </div>

      <div class="nc-seg zt-tabs" role="tablist">
        ${cfg.tabs.map(t => `<button type="button" class="nc-seg-btn${t.key === 'pos' ? ' active' : ''}" role="tab" data-tab="${t.key}">${t.label}</button>`).join('')}
      </div>
      ${tableHtml(cfg, -1)}
      ${tableHtml(cfg, 1)}
    `;

    const curveEl  = el.querySelector('#zt-curve');
    const resultEl = el.querySelector('#zt-result');
    const zInput   = el.querySelector('#zt-z');
    const pInput   = el.querySelector('#zt-p');
    const wraps    = { neg: el.querySelector('[data-sign="neg"]'), pos: el.querySelector('[data-sign="pos"]') };
    const tabBtns  = el.querySelectorAll('.zt-tabs [data-tab]');

    function showTab(key) {
      Object.entries(wraps).forEach(([k, w]) => { w.hidden = k !== key; });
      tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === key));
    }

    function highlight(cells) {
      el.querySelectorAll('.zt-selected, .zt-sel-axis').forEach(n => n.classList.remove('zt-selected', 'zt-sel-axis'));
      const inTable = cells.filter(zH => Math.abs(zH) <= maxZH);
      if (inTable.length) showTab(inTable[0] < 0 ? 'neg' : 'pos');
      inTable.forEach(zH => {
        const table = wraps[zH < 0 ? 'neg' : 'pos'];
        const cell = table.querySelector(`.zt-cell[data-zh="${zH}"]`);
        cell.classList.add('zt-selected');
        table.querySelector(`.zt-rowhead[data-row="${cell.dataset.row}"]`).classList.add('zt-sel-axis');
        table.querySelector(`.zt-colhead[data-col="${cell.dataset.col}"]`).classList.add('zt-sel-axis');
      });
    }

    function showZ(zH) {
      curveEl.innerHTML = curveSvg(zH / 100);
      resultEl.innerHTML = resultForZ(zH, cfg, maxZH);
      highlight([zH]);
    }

    tabBtns.forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

    zInput.addEventListener('input', () => {
      pInput.value = '';
      const z = NormalUI.parseNumber(zInput.value);
      if (z !== null) showZ(Math.round(z * 100));
    });

    pInput.addEventListener('input', () => {
      zInput.value = '';
      const p = NormalUI.parseNumber(pInput.value);
      if (p === null || p <= 0 || p >= 1) {
        resultEl.innerHTML = `<div class="zt-note">הסתברות חייבת להיות בין 0 ל-1 (למשל 0.975).</div>`;
        return;
      }
      const r = resultForP(p, cfg, maxZH);
      curveEl.innerHTML = curveSvg(r.z);
      resultEl.innerHTML = r.html;
      highlight(r.cells);
    });

    Object.values(wraps).forEach(table => {
      table.addEventListener('click', e => {
        const cell = e.target.closest('.zt-cell');
        if (!cell) return;
        const zH = Number(cell.dataset.zh);
        zInput.value = fmtZ(zH);
        pInput.value = '';
        showZ(zH);
      });

      // הדגשת שורה ועמודה במעבר עכבר
      table.addEventListener('mouseover', e => {
        const cell = e.target.closest('.zt-cell');
        table.querySelectorAll('.zt-hover').forEach(n => n.classList.remove('zt-hover'));
        if (!cell) return;
        table.querySelectorAll(`[data-col="${cell.dataset.col}"], [data-row="${cell.dataset.row}"]:not(tr)`)
          .forEach(n => n.classList.add('zt-hover'));
      });
      table.addEventListener('mouseleave', () => {
        table.querySelectorAll('.zt-hover').forEach(n => n.classList.remove('zt-hover'));
      });
    });

    showZ(0);
  }

  return { render };
})();
