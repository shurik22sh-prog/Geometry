// js/pages/normal-game.js – משחק "מצא בטבלה" (#/normal/game)
//
// #/normal/game = תפריט; #/normal/game/timed = נגד השעון (3 חיים); #/normal/game/<key> = משחק אימון
// מ-NORMAL_DIST.game.practice — בלי שעון ובלי חיים, אחד לכל סוג תשובה: 'cell' / 'headers' / 'type' (הקלדת z).
//
// טבלת Z אחת (z שלילי ואחריו z חיובי, באותו סדר כמו בדף הטבלה); הערכים הם בדיוק ערכי הטבלה (NormalDist.tableValue).
// נתון z → לוחצים על תא ההסתברות. נתונה הסתברות / אחוזים → בונים את z מהמסגרת:
// קודם כותרת השורה בעמודת z (כולל הסימן), ואם צדקו — כותרת העמודה למעלה (הספרה השנייה). לחיצה על תא בשאלות האלה היא רק רמז.
//
// זמן לכל קטגוריה בנפרד: timeFor(cat) = max(min, start − step × תשובות נכונות בקטגוריה).
// טעות או סוף זמן מורידים חיים, ולא משנים את הזמן של הקטגוריה.

const PageNormalGame = (() => {
  const { fmtP, fmtZ: fmtZNum } = NormalUI;
  const fmtZ = zH => fmtZNum(zH / 100);
  const BEST_KEY = 'normalGameBest';

  // ── מאגר השאלות ──
  // z = 0 מופיע בטבלה פעמיים (−0.00 ו-0.00), ולכן הוא לא נשאל בכלל.
  // z2p: כל שאר התאים.
  // p2z / pct2z: רק ערכים שמופיעים בתא אחד בלבד, כדי שלכל שאלה תהיה תשובה אחת (למשל 0.0003 חוזר כמה פעמים).
  function buildPool(tableCfg) {
    const maxZH = Math.round(tableCfg.rowMax * 100) + tableCfg.colCount - 1;
    const cells = [];
    for (let zH = -maxZH; zH <= maxZH; zH++) cells.push({ zH, value: fmtP(NormalDist.tableValue(zH / 100)) });
    const count = {};
    cells.forEach(c => { count[c.value] = (count[c.value] || 0) + 1; });
    const unique = cells.filter(c => count[c.value] === 1 && c.zH !== 0);
    return {
      z2p:   cells.filter(c => c.zH !== 0),
      p2z:   unique,
      pct2z: unique,
    };
  }

  function timeFor(cat, correctByCat, cfg) {
    return Math.max(cfg.minSeconds, cfg.startSeconds - cfg.stepSeconds * (correctByCat[cat] || 0));
  }

  // הטקסט שהתלמיד רואה בשאלה
  function questionValue(cat, cell) {
    if (cat === 'z2p') return `z = ${fmtZ(cell.zH)}`;
    if (cat === 'p2z') return cell.value;
    return `${(Number(cell.value) * 100).toFixed(2)}%`;
  }

  function readBest() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
  }
  function writeBest(v) {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* storage blocked — best score just isn't kept */ }
  }

  // ── מצבי משחק: 'timed' (נגד השעון) או מפתח של משחק אימון מ-cfg.practice ──
  const TIMED = 'timed';
  function practiceMode(key) { return NORMAL_DIST.game.practice.find(p => p.key === key) || null; }
  function modeTitle(key) {
    if (key === TIMED) return NORMAL_DIST.game.timedTitle;
    return practiceMode(key)?.title ?? null;
  }

  // #/normal/game → תפריט; #/normal/game/timed → נגד השעון; #/normal/game/<practice key> → אימון
  function render(el, modeKey) {
    const cfg = NORMAL_DIST.game;
    el.classList.add('layout-compact', 'layout-fill', 'ng-page');
    if (modeKey === TIMED) renderGame(el, cfg, null);
    else if (practiceMode(modeKey)) renderGame(el, cfg, practiceMode(modeKey));
    else renderStart(el, cfg);
  }

  function modeCard(key, icon, title, desc, extraCls = '') {
    return `
      <button type="button" class="ng-mode-card ${extraCls}" data-mode="${key}">
        <span class="ng-mode-icon">${icon}</span>
        <span class="ng-mode-text"><b>${title}</b><span>${desc}</span></span>
      </button>`;
  }

  function renderStart(el, cfg) {
    el.innerHTML = `
      <div class="ng-start ng-menu">
        <h1 class="section-title">${cfg.title}</h1>
        <p class="ng-start-intro">${cfg.intro}</p>
        ${modeCard(TIMED, '⏱️', cfg.timedTitle, cfg.timedDesc, 'ng-mode-timed')}
        <h2 class="ng-menu-sub">${cfg.practiceTitle}</h2>
        <div class="ng-mode-list">
          ${cfg.practice.map(p => modeCard(p.key, p.icon, p.title, p.desc)).join('')}
        </div>
      </div>`;
    el.querySelectorAll('.ng-mode-card').forEach(btn =>
      btn.addEventListener('click', () => Router.navigate(`/normal/game/${btn.dataset.mode}`)));
  }

  function renderEnd(el, cfg, score) {
    const best = Math.max(score, readBest());
    writeBest(best);
    el.innerHTML = `
      <div class="ng-start">
        <div class="ng-start-icon">${score > 0 && score >= best ? '🏆' : '💪'}</div>
        <h1 class="section-title">${cfg.gameOverTitle}</h1>
        <div class="ng-end-score">${score} ${cfg.scoreLabel}</div>
        <div class="ng-end-best">${cfg.bestLabel}: ${best}</div>
        <button type="button" class="nc-calc-btn ng-big-btn" id="ng-again">${cfg.againButton}</button>
      </div>`;
    el.querySelector('#ng-again').addEventListener('click', () => renderGame(el, cfg, null));
  }

  // practice = null ⇒ משחק נגד השעון; אחרת אובייקט מ-cfg.practice (בלי שעון ובלי חיים)
  function renderGame(el, cfg, practice) {
    const tableCfg = NORMAL_DIST.zTable;
    const pool = buildPool(tableCfg);
    const cols = tableCfg.colCount + 1;
    const timed = !practice;
    const cats = timed ? cfg.categories : cfg.categories.filter(c => practice.cats.includes(c.key));
    const state = {
      score: 0,
      total: 0,
      lives: cfg.lives,
      correctByCat: {},
      q: null,
      locked: true,
      lastZH: null,
      timer: null,
      pending: null,
      step: null,        // בשאלות headers: 'row' ואז 'col'
      hintTimer: null,
    };

    el.innerHTML = `
      <div class="ng-game">
        <div class="ng-top">
          <div class="ng-question">
            <div class="ng-prompt" id="ng-prompt"></div>
            <div class="ng-value" id="ng-value" dir="ltr"></div>
            <div class="ng-step" id="ng-step" hidden></div>
            <div class="nc-field ng-answer" id="ng-answer" hidden>
              <div class="nc-input-row">
                <input type="text" id="ng-input" inputmode="decimal" autocomplete="off" dir="ltr" placeholder="${cfg.typePlaceholder}">
                <button type="button" class="nc-sign-btn" id="ng-sign" title="${cfg.signButtonTitle}" aria-label="${cfg.signButtonTitle}">±</button>
                <button type="button" class="nc-calc-btn" id="ng-check">${cfg.checkButton}</button>
              </div>
            </div>
          </div>
          <div class="ng-status">
            ${timed ? `
            <div class="ng-time" id="ng-time" dir="ltr"></div>
            <div class="ng-timebar"><div class="ng-timebar-fill" id="ng-timebar"></div></div>
            <div class="ng-meta">
              <span>${cfg.scoreLabel}: <b id="ng-score">0</b></span>
              <span class="ng-lives" id="ng-lives" aria-label="${cfg.livesLabel}"></span>
            </div>` : `
            <div class="ng-practice-stats">${cfg.practiceCorrectLabel}: <b id="ng-score">0</b> ${cfg.practiceOfLabel} <b id="ng-total">0</b></div>
            <button type="button" class="ng-exit-btn" id="ng-exit">${cfg.exitPractice}</button>`}
          </div>
        </div>
        <div class="ng-feedback" id="ng-feedback" hidden>
          <span id="ng-feedback-text"></span>
          <button type="button" class="nc-calc-btn" id="ng-next">${cfg.nextButton}</button>
        </div>
        <div class="zt-table-wrap ng-table-wrap" dir="ltr">
          <table class="zt-table ng-table">
            <thead>${NormalUI.zTableHeadRow(tableCfg)}</thead>
            <tbody>
              <tr class="ng-section"><th colspan="${cols}">${cfg.negSection}</th></tr>
              ${NormalUI.zTableRows(tableCfg, -1)}
              <tr class="ng-section"><th colspan="${cols}">${cfg.posSection}</th></tr>
              ${NormalUI.zTableRows(tableCfg, 1)}
            </tbody>
          </table>
        </div>
      </div>`;

    const $ = sel => el.querySelector(sel);
    const promptEl = $('#ng-prompt'), valueEl = $('#ng-value'), stepEl = $('#ng-step');
    const timeEl = $('#ng-time'), barEl = $('#ng-timebar');          // רק במשחק נגד השעון
    const scoreEl = $('#ng-score'), livesEl = $('#ng-lives'), totalEl = $('#ng-total');
    const answerEl = $('#ng-answer'), inputEl = $('#ng-input');
    const feedbackEl = $('#ng-feedback'), feedbackText = $('#ng-feedback-text'), nextBtn = $('#ng-next');
    const table = $('.ng-table'), wrap = $('.ng-table-wrap');

    const alive = () => scoreEl.isConnected;   // הדף הוחלף (ניווט) — מפסיקים טיימרים
    const stopTimer = () => { clearInterval(state.timer); state.timer = null; };

    function drawLives() {
      if (timed) livesEl.textContent = '❤️'.repeat(state.lives) + '🤍'.repeat(cfg.lives - state.lives);
    }

    function drawScore() {
      scoreEl.textContent = state.score;
      if (totalEl) totalEl.textContent = state.total;
    }

    function clearMarks() {
      table.querySelectorAll('.ng-correct, .ng-wrong, .ng-reveal')
        .forEach(n => n.classList.remove('ng-correct', 'ng-wrong', 'ng-reveal'));
    }

    function pickQuestion() {
      const cat = cats[Math.floor(Math.random() * cats.length)];
      const list = pool[cat.key];
      let cell;
      do { cell = list[Math.floor(Math.random() * list.length)]; } while (cell.zH === state.lastZH && list.length > 1);
      state.lastZH = cell.zH;
      const answer = practice ? practice.answer : cat.answer;
      return { cat: cat.key, answer, prompt: cat.prompt, zH: cell.zH, text: questionValue(cat.key, cell) };
    }

    // ── שאלות "headers": בונים את z מהמסגרת — שלב 'row' (כותרת שורה בעמודת z) ואז שלב 'col' (כותרת עמודה למעלה) ──
    // step: 'row' / 'col' (שאלות headers), 'type' (הקלדת z), או null
    const STEP_TEXT = { row: cfg.stepRow, col: cfg.stepCol, type: cfg.stepType };
    function setStep(step) {
      state.step = step;
      table.classList.toggle('ng-pick-col', step === 'col');
      table.classList.toggle('ng-pick-row', step === 'row');
      table.classList.toggle('ng-pick-none', step === 'type');
      answerEl.hidden = step !== 'type';
      stepEl.hidden = !step;
      stepEl.classList.remove('ng-step-hint');
      if (step) stepEl.textContent = STEP_TEXT[step];
    }

    function flashHint(text) {
      clearTimeout(state.hintTimer);
      stepEl.textContent = text;
      stepEl.classList.add('ng-step-hint');
      state.hintTimer = setTimeout(() => { if (state.step) setStep(state.step); }, 1600);
    }

    // הכותרות הנכונות של z: עמודה = הספרה השנייה, שורה = |z| בעשיריות + הסימן
    function answerHeads(zH) {
      const a = Math.abs(zH);
      return {
        col: table.querySelector(`.zt-colhead[data-col="${a % 10}"]`),
        row: table.querySelector(`.zt-rowhead[data-row="${Math.floor(a / 10)}"][data-sign="${zH < 0 ? -1 : 1}"]`),
      };
    }

    function startTimer(seconds) {
      const end = performance.now() + seconds * 1000;
      const tick = () => {
        if (!alive()) { stopTimer(); return; }
        const left = Math.max(0, end - performance.now());
        timeEl.textContent = Math.ceil(left / 1000);
        barEl.style.width = (left / (seconds * 1000) * 100) + '%';
        barEl.classList.toggle('ng-low', left < 5000);
        if (left <= 0) { stopTimer(); onMiss(null, true); }
      };
      stopTimer();
      tick();
      state.timer = setInterval(tick, 100);
    }

    function nextQuestion() {
      if (!alive()) return;
      clearMarks();
      feedbackEl.hidden = true;
      state.q = pickQuestion();
      promptEl.textContent = state.q.prompt;
      valueEl.textContent = state.q.text;
      setStep({ headers: 'row', type: 'type' }[state.q.answer] || null);
      if (state.q.answer === 'type') { inputEl.value = ''; inputEl.focus({ preventScroll: true }); }
      state.locked = false;
      if (timed) startTimer(timeFor(state.q.cat, state.correctByCat, cfg));
    }

    function cellOf(zH) { return table.querySelector(`.zt-cell[data-zh="${zH}"]`); }

    function onCorrect(cell) {
      stopTimer();
      state.locked = true;
      const wasType = state.q.answer === 'type';
      setStep(null);
      state.score++;
      state.total++;
      state.correctByCat[state.q.cat] = (state.correctByCat[state.q.cat] || 0) + 1;
      drawScore();
      cell.classList.add('ng-correct');
      if (wasType) {
        const heads = answerHeads(state.q.zH);
        heads.row.classList.add('ng-correct');
        heads.col.classList.add('ng-correct');
        cell.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
      }
      SoundManager.playCorrect();
      feedbackText.textContent = cfg.correctMsg;
      feedbackEl.className = 'ng-feedback ng-ok';
      nextBtn.hidden = true;
      feedbackEl.hidden = false;
      state.pending = setTimeout(nextQuestion, 900);
    }

    // clickedCell: התא / הכותרת שנלחצו, או null (הקלדה שגויה, או סוף זמן כש-timedOut).
    function onMiss(clickedCell, timedOut = false) {
      stopTimer();
      state.locked = true;
      const withHeads = state.q.answer !== 'cell';
      setStep(null);
      state.total++;
      drawScore();
      if (timed) { state.lives--; drawLives(); }
      if (clickedCell) clickedCell.classList.add('ng-wrong');
      const right = cellOf(state.q.zH);
      right.classList.add('ng-reveal');
      if (withHeads) {
        const heads = answerHeads(state.q.zH);
        // כותרת שכבר נבחרה נכון נשארת ירוקה; השאר מסומנות בצהוב
        [heads.col, heads.row].forEach(h => { if (h !== clickedCell && !h.classList.contains('ng-correct')) h.classList.add('ng-reveal'); });
      }
      right.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
      SoundManager.playWrong();
      feedbackText.textContent = `${timedOut ? cfg.timeoutMsg : cfg.wrongMsg} ${cfg.answerMsg} z = ${fmtZ(state.q.zH)} → ${fmtP(NormalDist.tableValue(state.q.zH / 100))}`;
      feedbackEl.className = 'ng-feedback ng-bad';
      nextBtn.hidden = false;
      feedbackEl.hidden = false;
    }

    table.addEventListener('click', e => {
      if (state.locked || state.q.answer === 'type') return;   // בהקלדה הטבלה רק לעיון
      const cell = e.target.closest('.zt-cell');
      if (state.q.answer === 'cell') {
        if (!cell) return;
        if (Number(cell.dataset.zh) === state.q.zH) onCorrect(cell);
        else onMiss(cell);
        return;
      }
      // שאלת headers: לחיצה על תא — רק רמז, לא טעות
      if (cell) { flashHint(cfg.frameHint); return; }
      const heads = answerHeads(state.q.zH);
      const head = e.target.closest(state.step === 'col' ? '.zt-colhead' : '.zt-rowhead');
      if (!head) return;   // לחיצה על כותרת מהסוג האחר / על פינת z / על שורת חלק — מתעלמים
      if (head !== heads[state.step]) { onMiss(head); return; }
      head.classList.add('ng-correct');
      if (state.step === 'row') { SoundManager.playCorrect(); setStep('col'); }
      else onCorrect(cellOf(state.q.zH));
    });

    // ── הקלדת z (אימון 'type'): נכון רק אם z בדיוק כמו בטבלה, כולל הסימן ──
    function checkTyped() {
      if (state.locked || state.q.answer !== 'type') return;
      const v = NormalUI.parseNumber(inputEl.value);
      if (v === null) { flashHint(cfg.typeError); return; }   // קלט לא מספרי — רק הערה, לא טעות
      inputEl.blur();
      if (Math.round(v * 100) === state.q.zH) onCorrect(cellOf(state.q.zH));
      else onMiss(null);
    }
    $('#ng-check').addEventListener('click', checkTyped);
    inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') checkTyped(); });
    $('#ng-sign').addEventListener('click', () => {
      const s = inputEl.value.trim();
      inputEl.value = /^[-−]/.test(s) ? s.replace(/^[-−]/, '') : '−' + s;
      inputEl.focus();
    });

    nextBtn.addEventListener('click', () => {
      if (timed && state.lives <= 0) renderEnd(el, cfg, state.score);
      else nextQuestion();
    });
    if (!timed) $('#ng-exit').addEventListener('click', () => Router.navigate('/normal/game'));

    drawLives();
    wrap.scrollTop = 0;
    nextQuestion();
  }

  return { render, modeTitle, buildPool, timeFor, questionValue };
})();
