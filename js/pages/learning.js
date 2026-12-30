// js/pages/learning.js

const PageLearning = (() => {

  // Question building (Quiz, js/utils/quiz.js) and the answer areas (QuizUI, js/utils/quiz-ui.js)
  // are shared with "בואו נלמד".
  const { shuffle, truncate, levelOf } = Quiz;

  // Level picker shared by all three games. The game area stays hidden until a level is chosen,
  // then start(stage, level) runs the game inside it; "שנה רמה" hides the game and restores the picker.
  function withLevelPicker(el, start) {
    el.innerHTML = `
      <div class="game-level-picker" id="game-level-picker">
        <label class="game-level-label" for="game-level-select">בחר רמה כדי להתחיל</label>
        <select class="game-level-select" id="game-level-select">
          <option value="" disabled selected>בחר רמה…</option>
          ${GAME_LEVELS.map(l => `<option value="${l.level}">${l.label}</option>`).join('')}
        </select>
      </div>
      <div class="game-level-area" id="game-level-area" hidden>
        <button class="game-change-level" id="game-change-level">שנה רמה</button>
        <div id="game-stage"></div>
      </div>
    `;

    const picker = el.querySelector('#game-level-picker');
    const select = el.querySelector('#game-level-select');
    const area   = el.querySelector('#game-level-area');
    const stage  = el.querySelector('#game-stage');

    select.addEventListener('change', () => {
      picker.hidden = true;
      area.hidden = false;
      start(stage, Number(select.value));
    });

    el.querySelector('#game-change-level').addEventListener('click', () => {
      area.hidden = true;
      stage.innerHTML = '';
      select.value = '';   // back to the placeholder, so re-choosing the same level fires `change`
      picker.hidden = false;
    });
  }

  // ════════════════════════════════════════════════════════════════════════════
  // GAME 1 — "מה המשפט?" (identify theorem from diagram)
  // ════════════════════════════════════════════════════════════════════════════

  // Pool = theorems with a diagram, at or below the chosen level (distractors come from the same pool).
  function buildQuestions(level) {
    const pool = ALL_THEOREMS.filter(t => Quiz.hasDiagram(t.diagram) && levelOf(t.categoryKey, t.subcat) <= level);
    return shuffle(pool).map(correct => {
      const distractors = Quiz.theoremDistractors(correct, pool);
      return distractors && { diagramKey: correct.diagram, correct, options: shuffle([correct, ...distractors]) };
    }).filter(Boolean);
  }

  function renderResult(el, score, total, restart) {
    const pct = Math.round(score / total * 100);
    const msg = pct === 100 ? '!מושלם' : pct >= 70 ? 'כל הכבוד!' : 'כדאי לתרגל עוד';
    el.innerHTML = `
      <div class="game-result">
        <div class="game-result-emoji">${pct === 100 ? '🎉' : pct >= 70 ? '👍' : '💪'}</div>
        <div class="game-result-title">${msg}</div>
        <div class="game-result-score">${score} מתוך ${total} נכונות</div>
        <div class="game-result-bar">
          <div class="game-result-fill" style="width:0%"></div>
        </div>
        <button class="game-restart-btn" id="game-restart">שחק שוב</button>
      </div>
    `;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.querySelector('.game-result-fill').style.width = pct + '%';
    }));
    el.querySelector('#game-restart').addEventListener('click', restart);
  }

  function renderQuestion(el, questions, idx, score, restart) {
    const q = questions[idx];
    const total = questions.length;

    el.innerHTML = `
      <div class="game-header">
        <div class="game-progress">שאלה ${idx + 1} מתוך ${total}</div>
        <div class="game-score">✓ ${score}</div>
      </div>
      <div class="game-diagram">${Quiz.diagram(q.diagramKey)}</div>
      <div class="game-question-label">לאיזה משפט מתאים השרטוט?</div>
      ${QuizUI.choiceHtml(q.options.map(opt => ({ html: truncate(opt.text), correct: opt === q.correct })))}
      <button class="game-next-btn" id="game-next" style="visibility:hidden">
        ${idx + 1 < total ? 'הבא ›' : 'לתוצאות'}
      </button>
    `;

    QuizUI.bindChoice(el, isCorrect => {
      if (isCorrect) score++;
      setTimeout(() => { el.querySelector('#game-next').style.visibility = 'visible'; }, 500);
    });

    el.querySelector('#game-next').addEventListener('click', () => {
      if (idx + 1 < total) renderQuestion(el, questions, idx + 1, score, restart);
      else renderResult(el, score, total, restart);
    });
  }

  function startGame(el, level) {
    const questions = buildQuestions(level);
    if (!questions.length) {
      el.innerHTML = '<p style="text-align:center;color:var(--text-muted)">לא נמצאו שאלות</p>';
      return;
    }
    renderQuestion(el, questions, 0, 0, () => startGame(el, level));
  }

  // ════════════════════════════════════════════════════════════════════════════
  // GAME 2 — "אילו משפטים נכונים?" (select all true statements for a shape)
  // ════════════════════════════════════════════════════════════════════════════

  function buildGame2Questions(level) {
    const scenarios = GAME2_SCENARIOS.filter(sc =>
      levelOf(sc.correctSource.categoryKey, sc.correctSource.subcat) <= level);
    return shuffle(scenarios).map(scenario => {
      const statements = Quiz.game2Statements(scenario);
      return statements && {
        diagramKey:   scenario.diagramKey,
        title:        scenario.title,
        statements,
        totalCorrect: statements.filter(st => st.isCorrect).length,
      };
    }).filter(Boolean);
  }

  function renderGame2Result(el, found, total, startGame2Fn) {
    const pct = Math.round(found / total * 100);
    const msg = pct === 100 ? '!מושלם' : pct >= 70 ? 'כל הכבוד!' : 'כדאי לתרגל עוד';
    el.innerHTML = `
      <div class="game-result">
        <div class="game-result-emoji">${pct === 100 ? '🎉' : pct >= 70 ? '👍' : '💪'}</div>
        <div class="game-result-title">${msg}</div>
        <div class="game-result-score">מצאת ${found} נכונים מתוך ${total}</div>
        <div class="game-result-bar">
          <div class="game-result-fill" style="width:0%"></div>
        </div>
        <button class="game-restart-btn" id="g2-restart">שחק שוב</button>
      </div>
    `;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.querySelector('.game-result-fill').style.width = pct + '%';
    }));
    el.querySelector('#g2-restart').addEventListener('click', startGame2Fn);
  }

  function renderGame2Question(el, questions, idx, totalScore, level) {
    const q = questions[idx];
    const total = questions.length;
    const needed = q.totalCorrect;

    el.innerHTML = `
      <div class="game-header">
        <div class="game-progress">שרטוט ${idx + 1} מתוך ${total}</div>
        <div class="game-score g2-counter" id="g2-counter">מצאת 0 מתוך ${needed}</div>
      </div>
      <div class="game-diagram">${Quiz.game2Diagram(q.diagramKey)}</div>
      ${QuizUI.statementsHtml(q.title, 'סמן את כל המשפטים הנכונים:', q.statements, 'גלה תשובות')}
    `;
    el.querySelector('.game2-actions').insertAdjacentHTML('beforeend', `
      <button class="game-next-btn g2-next" id="g2-next" style="visibility:hidden">
        ${idx + 1 < total ? 'הבא ›' : 'לתוצאות'}
      </button>`);

    QuizUI.bindStatements(el, {
      onFind: found => {
        totalScore.found++;
        el.querySelector('#g2-counter').textContent = `מצאת ${found} מתוך ${needed}`;
      },
      onDone: () => { el.querySelector('#g2-next').style.visibility = 'visible'; },
    });

    el.querySelector('#g2-next').addEventListener('click', () => {
      if (idx + 1 < total) renderGame2Question(el, questions, idx + 1, totalScore, level);
      else renderGame2Result(el, totalScore.found, totalScore.total, () => startGame2(el, level));
    });
  }

  function startGame2(el, level) {
    const questions = buildGame2Questions(level);
    if (!questions.length) {
      el.innerHTML = '<p style="text-align:center;color:var(--text-muted)">לא נמצאו שאלות</p>';
      return;
    }
    const totalScore = {
      found: 0,
      total: questions.reduce((s, q) => s + q.totalCorrect, 0),
    };
    renderGame2Question(el, questions, 0, totalScore, level);
  }

  // ════════════════════════════════════════════════════════════════════════════
  // GAME 3 — "זהה את ההגדרה" (pick the definition shown + all relevant theorems)
  // ════════════════════════════════════════════════════════════════════════════

  function renderGame3Question(el, questions, idx, score) {
    const q = questions[idx];
    const total = questions.length;

    // Diagram: same registry the definition pages and the modal use.
    el.innerHTML = `
      <div class="game-header">
        <div class="game-progress">שאלה ${idx + 1} מתוך ${total}</div>
        <div class="game-score">✓ ${score}</div>
      </div>
      <div class="game-diagram">${Quiz.diagram(DEFINITIONS[q.targetDefinitionId].diagram)}</div>
      ${QuizUI.game3Html(q)}
      <button class="game-next-btn" id="g3-next" hidden>${idx + 1 < total ? 'הבא ›' : 'לתוצאות'}</button>
    `;

    const nextBtn = el.querySelector('#g3-next');
    QuizUI.bindGame3(el, q, isCorrect => {
      if (isCorrect) score++;
      nextBtn.hidden = false;
    });

    nextBtn.addEventListener('click', () => {
      if (idx + 1 < total) renderGame3Question(el, questions, idx + 1, score);
      // "Play again" replays the same (level-filtered) pool in a fresh order.
      else renderResult(el, score, total, () => renderGame3Question(el, shuffle(questions), 0, 0));
    });
  }

  // Pool = GAME3_QUESTIONS whose level <= chosen level (each question stores its own level).
  function startGame3(el, level) {
    renderGame3Question(el, shuffle(GAME3_QUESTIONS.filter(q => q.level <= level)), 0, 0);
  }

  // ── Public render ────────────────────────────────────────────────────────────
  function render(el, moduleId) {
    const games = { 1: startGame, 2: startGame2, 3: startGame3 };
    if (games[moduleId]) {
      withLevelPicker(el, games[moduleId]);   // every game starts with the level choice
    } else {
      el.innerHTML = `
        <div class="placeholder-screen">
          <div class="icon">🚧</div>
          <h2>למידה ${moduleId ?? ''}</h2>
          <p>מודול זה נמצא בבנייה ויהיה זמין בקרוב.</p>
        </div>
      `;
    }
  }

  return { render };
})();
