// js/pages/z-table.js – טבלת Z אינטראקטיבית (#/normal/z-table)
//
// הערכים מחושבים ב-NormalDist.tableValue (Φ מעוגלת ל-4 ספרות) — זהים לטבלה המודפסת.
// z של כל תא נשמר כמספר שלם במאיות (zH = 196 ⇐ z = 1.96) כדי להימנע משגיאות עיגול.

const PageZTable = (() => {
  const { fmtP, math, curveSvg } = NormalUI;
  const fmtZ = zH => NormalUI.fmtZ(zH / 100);   // z במאיות → "1.96" / "−1.96"

  // ── הטבלה ──
  function tableHtml(cfg) {
    const rows = Math.round(cfg.rowMax / cfg.rowStep);
    const head = Array.from({ length: cfg.colCount }, (_, c) =>
      `<th class="zt-colhead" data-col="${c}">0.0${c}</th>`).join('');
    const body = Array.from({ length: rows + 1 }, (_, r) => {
      const cells = Array.from({ length: cfg.colCount }, (_, c) => {
        const zH = r * 10 + c;
        return `<td class="zt-cell" data-zh="${zH}" data-row="${r}" data-col="${c}">${fmtP(NormalDist.tableValue(zH / 100))}</td>`;
      }).join('');
      return `<tr data-row="${r}"><th class="zt-rowhead" data-row="${r}">${(r / 10).toFixed(1)}</th>${cells}</tr>`;
    }).join('');
    return `
      <div class="zt-table-wrap" dir="ltr">
        <table class="zt-table">
          <thead><tr><th class="zt-corner">z</th>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>`;
  }

  // ── הסבר התוצאה ──
  function resultForZ(zH, cfg, maxZH) {
    const a = Math.abs(zH);
    const phiA = NormalDist.tableValue(a / 100);
    if (a > maxZH) {
      const v = zH > 0 ? 1 : 0;
      return `<div class="zt-big">${math(`Φ(${fmtZ(zH)}) ≈ ${fmtP(v)}`)}</div>
              <div class="zt-note">הערך מחוץ לטבלה (|z| &gt; ${fmtZ(maxZH)}), ולכן השטח כמעט ${v === 1 ? 'כולו משמאל' : 'אפסי'}.</div>`;
    }
    if (zH >= 0) {
      return `<div class="zt-big">${math(`Φ(${fmtZ(zH)}) = ${fmtP(phiA)}`)}</div>
              <div class="zt-line">${math(`P(Z ≤ ${fmtZ(zH)}) = ${fmtP(phiA)}`)}</div>
              <div class="zt-line">${math(`P(Z > ${fmtZ(zH)}) = 1 − ${fmtP(phiA)} = ${fmtP(1 - phiA)}`)}</div>`;
    }
    return `<div class="zt-big">${math(`Φ(${fmtZ(zH)}) = ${fmtP(1 - phiA)}`)}</div>
            <div class="zt-note">${cfg.symmetryNote}</div>
            <div class="zt-line">${math(`Φ(${fmtZ(zH)}) = 1 − Φ(${fmtZ(a)}) = 1 − ${fmtP(phiA)} = ${fmtP(1 - phiA)}`)}</div>`;
  }

  // חיפוש הפוך: התא/ים שערכם הכי קרוב ל-target (בטבלה של z ≥ 0)
  function closestCells(target, maxZH) {
    const t = target * 10000;
    let best = Infinity, found = [];
    for (let zH = 0; zH <= maxZH; zH++) {
      const d = Math.abs(Math.round(NormalDist.cdf(zH / 100) * 10000) - t);
      if (d < best - 1e-9)            { best = d; found = [zH]; }
      else if (Math.abs(d - best) < 1e-9) found.push(zH);
    }
    return found;
  }

  function resultForP(p, cfg, maxZH) {
    const neg = p < 0.5;
    const target = neg ? 1 - p : p;
    const cells = closestCells(target, maxZH);
    const sign = neg ? -1 : 1;
    const zVal = sign * cells.reduce((s, c) => s + c, 0) / cells.length / 100;
    const zText = cells.length > 1
      ? `${neg ? '−' : ''}${Math.abs(zVal).toFixed(3)}`
      : fmtZ(sign * cells[0]);
    let html = `<div class="zt-big">${math(`z ≈ ${zText}`)}</div>
                <div class="zt-note">${cfg.reverseNote}</div>`;
    if (cells.length > 1) {
      html += `<div class="zt-line">${math(`Φ(${fmtZ(cells[0])}) = ${fmtP(NormalDist.tableValue(cells[0] / 100))}`)} ,
               ${math(`Φ(${fmtZ(cells[1])}) = ${fmtP(NormalDist.tableValue(cells[1] / 100))}`)}
               — ההסתברות נמצאת בדיוק באמצע, לכן לוקחים את הממוצע.</div>`;
    }
    if (neg) {
      html += `<div class="zt-note">${cfg.symmetryNote} מחפשים בטבלה את ${math(`1 − ${fmtP(p)} = ${fmtP(target)}`)}, ו-z יוצא שלילי.</div>`;
    }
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

      ${tableHtml(cfg)}
    `;

    const curveEl  = el.querySelector('#zt-curve');
    const resultEl = el.querySelector('#zt-result');
    const zInput   = el.querySelector('#zt-z');
    const pInput   = el.querySelector('#zt-p');
    const table    = el.querySelector('.zt-table');

    function highlight(cells) {
      table.querySelectorAll('.zt-selected, .zt-sel-axis').forEach(n => n.classList.remove('zt-selected', 'zt-sel-axis'));
      cells.filter(zH => zH <= maxZH).forEach(zH => {
        const cell = table.querySelector(`.zt-cell[data-zh="${zH}"]`);
        cell.classList.add('zt-selected');
        table.querySelector(`.zt-rowhead[data-row="${cell.dataset.row}"]`).classList.add('zt-sel-axis');
        table.querySelector(`.zt-colhead[data-col="${cell.dataset.col}"]`).classList.add('zt-sel-axis');
      });
    }

    function showZ(zH) {
      curveEl.innerHTML = curveSvg(zH / 100);
      resultEl.innerHTML = resultForZ(zH, cfg, maxZH);
      highlight([Math.abs(zH)]);
    }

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

    showZ(0);
  }

  return { render };
})();
