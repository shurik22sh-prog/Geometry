// js/pages/learning.js

const PageLearning = (() => {

  // ── Shared helpers ───────────────────────────────────────────────────────────
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Topic level of a theorem / Game 2 scenario source (THEOREM_LEVELS in game-levels.js).
  function levelOf(categoryKey, subcat) {
    return THEOREM_LEVELS.subcats[`${categoryKey}/${subcat}`] ?? THEOREM_LEVELS.categories[categoryKey];
  }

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

  // Links/underscores stripped, no HTML yet — safe to measure/cut by character length.
  function plainText(text) {
    return Parser.stripLinks(text).replace(/_/g, ' ');
  }

  // Formula formatting ({a/b}, ~text~) applied on top of plainText, matching how the
  // same markers render in the full theorem sentence (Parser.parseText).
  function cleanText(text) {
    return Parser.parseFormulas(plainText(text));
  }

  // Truncates the plain text first, then converts formulas — so a cut can never land
  // in the middle of generated HTML (e.g. slicing a <span class="frac"> tag in half).
  function truncate(text, max = 110) {
    const t = plainText(text);
    const cut = t.length > max ? t.substring(0, max) + '…' : t;
    return Parser.parseFormulas(cut);
  }

  // ════════════════════════════════════════════════════════════════════════════
  // GAME 1 — "מה המשפט?" (identify theorem from diagram)
  // ════════════════════════════════════════════════════════════════════════════

  // Pool = theorems with a diagram, at or below the chosen level (distractors come from the same pool).
  function buildQuestions(level) {
    const pool = ALL_THEOREMS.filter(t => t.diagram && DIAGRAM_RENDERERS[t.diagram]
                                       && levelOf(t.categoryKey, t.subcat) <= level);
    return shuffle(pool).map(correct => {
      const sameCat = pool.filter(t => t.categoryKey === correct.categoryKey && t !== correct);
      const otherCat = pool.filter(t => t.categoryKey !== correct.categoryKey);
      const distractorPool = sameCat.length >= 3 ? sameCat : [...sameCat, ...otherCat];
      const distractors = shuffle(distractorPool).slice(0, 3);
      if (distractors.length < 3) return null;
      return { diagramKey: correct.diagram, correct, options: shuffle([correct, ...distractors]) };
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
    const diagramSvg = DIAGRAM_RENDERERS[q.diagramKey]
      ? DIAGRAM_RENDERERS[q.diagramKey]({ color: '#cc2222' })
      : '';

    el.innerHTML = `
      <div class="game-header">
        <div class="game-progress">שאלה ${idx + 1} מתוך ${total}</div>
        <div class="game-score">✓ ${score}</div>
      </div>
      <div class="game-diagram">${diagramSvg}</div>
      <div class="game-question-label">לאיזה משפט מתאים השרטוט?</div>
      <div class="game-options" id="game-options">
        ${q.options.map((opt, i) => `
          <button class="game-option" data-idx="${i}" data-correct="${opt === q.correct}">
            ${truncate(opt.text)}
          </button>
        `).join('')}
      </div>
      <button class="game-next-btn" id="game-next" style="visibility:hidden">
        ${idx + 1 < total ? 'הבא ›' : 'לתוצאות'}
      </button>
    `;

    let answered = false;
    el.querySelectorAll('.game-option').forEach(btn => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        console.log('answer clicked');
        const isCorrect = btn.dataset.correct === 'true';
        btn.classList.add(isCorrect ? 'correct' : 'wrong');
        if (isCorrect) {
          SoundManager.playCorrect();
          score++;
        } else {
          SoundManager.playWrong();
        }
        el.querySelectorAll('.game-option').forEach(b => { b.disabled = true; });
        setTimeout(() => { el.querySelector('#game-next').style.visibility = 'visible'; }, 500);
      });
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

  const GAME2_RENDERERS = {
    'game2-parallelogram':  () => DiagramGame2Parallelogram.render({}),
    'game2-isosceles':      () => DiagramGame2Isosceles.render({}),
    'game2-rectangle':      () => DiagramGame2Rectangle.render({}),
    'game2-right-triangle': () => DiagramGame2RightTriangle.render({}),
    'game2-rhombus':        () => DiagramGame2Rhombus.render({}),
    // template-based (new diagrams use templates, not legacy files)
    'game2-parallel':       () => scene('parallel-transversal', {
                                    highlight: 'none', showLineLabels: false, showParallelMarks: true }),
    'game2-triangle':       () => scene('triangle', {}),
    'game2-midsegment':     () => scene('triangle', { midsegment: true }),
  };
  function scene(templateKey, config) {
    return SceneRenderer.render(TemplateRegistry.get(templateKey).build(config), {});
  }

  function pickTheoremText(rawText) {
    const clean = cleanText(rawText);
    const parts = clean.split(/\s*וההפך:\s*/);
    return parts[Math.floor(Math.random() * parts.length)].trim();
  }

  function buildGame2Questions(level) {
    const scenarios = GAME2_SCENARIOS.filter(sc =>
      levelOf(sc.correctSource.categoryKey, sc.correctSource.subcat) <= level);
    return shuffle(scenarios).map(scenario => {
      const { categoryKey, subcat } = scenario.correctSource;
      const correctTheorems = THEOREMS[categoryKey].items
        .filter(t => t.subcat === subcat && t.diagram && DIAGRAM_RENDERERS[t.diagram]);

      if (!correctTheorems.length) return null;

      const totalCount = 8 + Math.floor(Math.random() * 8); // 8–15
      // at least 3 false statements, even when a shape has many true ones (the general triangle has 10)
      const numFalse = Math.max(3, totalCount - correctTheorems.length);
      const falseSubset = shuffle([...scenario.falseStatements]).slice(0, numFalse);

      const statements = shuffle([
        ...correctTheorems.map(t => ({ text: pickTheoremText(t.text), isCorrect: true  })),
        ...falseSubset.map(text  => ({ text,                           isCorrect: false })),
      ]);

      return {
        diagramKey:   scenario.diagramKey,
        title:        scenario.title,
        statements,
        totalCorrect: correctTheorems.length,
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
    const diagramSvg = GAME2_RENDERERS[q.diagramKey]
      ? GAME2_RENDERERS[q.diagramKey]()
      : '';

    let foundCorrect = 0;
    const needed = q.totalCorrect;

    el.innerHTML = `
      <div class="game-header">
        <div class="game-progress">שרטוט ${idx + 1} מתוך ${total}</div>
        <div class="game-score g2-counter" id="g2-counter">מצאת 0 מתוך ${needed}</div>
      </div>
      <div class="game-diagram">${diagramSvg}</div>
      <div class="game2-title">${q.title}</div>
      <div class="game2-label">סמן את כל המשפטים הנכונים:</div>
      <div class="game2-statements" id="g2-stmts">
        ${q.statements.map((s, i) => `
          <button class="game2-stmt" data-idx="${i}" data-correct="${s.isCorrect}">
            ${s.text}
          </button>
        `).join('')}
      </div>
      <div class="game2-actions">
        <button class="game2-reveal-btn" id="g2-reveal">גלה תשובות</button>
        <button class="game-next-btn g2-next" id="g2-next" style="visibility:hidden">
          ${idx + 1 < total ? 'הבא ›' : 'לתוצאות'}
        </button>
      </div>
    `;

    function updateCounter() {
      el.querySelector('#g2-counter').textContent = `מצאת ${foundCorrect} מתוך ${needed}`;
    }

    function showNext() {
      el.querySelector('#g2-next').style.visibility = 'visible';
    }

    el.querySelectorAll('.game2-stmt').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('correct') || btn.classList.contains('wrong')) return;
        const isCorrect = btn.dataset.correct === 'true';
        console.log('answer clicked');
        if (isCorrect) {
          btn.classList.add('correct');
          btn.disabled = true;
          foundCorrect++;
          totalScore.found++;
          SoundManager.playCorrect();
          updateCounter();
          if (foundCorrect === needed) {
            setTimeout(showNext, 300);
          }
        } else {
          btn.classList.add('wrong');
          btn.disabled = true;
          SoundManager.playWrong();
        }
      });
    });

    el.querySelector('#g2-reveal').addEventListener('click', () => {
      el.querySelectorAll('.game2-stmt').forEach(btn => {
        if (btn.dataset.correct === 'true' && !btn.classList.contains('correct')) {
          btn.classList.add('revealed');
        }
        btn.disabled = true;
      });
      el.querySelector('#g2-reveal').disabled = true;
      showNext();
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

  function getDefinitionById(id) { return DEFINITIONS[id]; }
  function getTheoremById(id)    { return ALL_THEOREMS.find(t => t.id === id); }

  // One <label> per answer. `type` is 'radio' (definition, single choice) or
  // 'checkbox' (theorems, multiple choice); `isCorrect` is kept in data-correct for the reveal step.
  function g3Option(type, name, id, html, isCorrect) {
    return `
      <label class="g3-option" data-correct="${isCorrect}">
        <input type="${type}" name="${name}" value="${id}">
        <span>${html}</span>
      </label>`;
  }

  function renderGame3Question(el, questions, idx, score) {
    const q = questions[idx];
    const total = questions.length;
    const def = getDefinitionById(q.targetDefinitionId);

    // Diagram: same registry the definition pages and the modal use.
    const diagramSvg = def.diagram && DIAGRAM_RENDERERS[def.diagram]
      ? DIAGRAM_RENDERERS[def.diagram]({ color: '#cc2222' })
      : '';

    // Each column is shuffled independently on every render.
    const defOptions = shuffle([
      { id: q.targetDefinitionId, correct: true },
      ...q.definitionDistractors.map(id => ({ id, correct: false })),
    ]);
    const thmOptions = shuffle([
      ...q.correctTheoremIds.map(id => ({ id, correct: true })),
      ...q.theoremDistractors.map(id => ({ id, correct: false })),
    ]);

    el.innerHTML = `
      <div class="game-header">
        <div class="game-progress">שאלה ${idx + 1} מתוך ${total}</div>
        <div class="game-score">✓ ${score}</div>
      </div>
      <div class="game-diagram" id="game3-diagram-container">${diagramSvg}</div>
      <div class="g3-columns">
        <div class="g3-col">
          <div class="g3-col-title">מה מתואר בשרטוט?</div>
          ${defOptions.map(o => g3Option('radio', 'g3-def', o.id, getDefinitionById(o.id).title, o.correct)).join('')}
        </div>
        <div class="g3-col">
          <div class="g3-col-title">אילו משפטים רלוונטיים להגדרה? (אפשר לסמן כמה)</div>
          ${thmOptions.map(o => g3Option('checkbox', 'g3-thm', o.id, cleanText(getTheoremById(o.id).text), o.correct)).join('')}
        </div>
      </div>
      <div class="g3-feedback" id="g3-feedback" hidden></div>
      <button class="game-next-btn" id="g3-check" disabled>בדוק תשובה</button>
      <button class="game-next-btn" id="g3-next" hidden>${idx + 1 < total ? 'הבא ›' : 'לתוצאות'}</button>
    `;

    const inputs   = [...el.querySelectorAll('.g3-option input')];
    const checkBtn = el.querySelector('#g3-check');
    const nextBtn  = el.querySelector('#g3-next');

    // The check button is enabled only once a definition AND at least one theorem are chosen.
    function updateCheckState() {
      const hasDef = inputs.some(i => i.type === 'radio'    && i.checked);
      const hasThm = inputs.some(i => i.type === 'checkbox' && i.checked);
      checkBtn.disabled = !(hasDef && hasThm);
    }
    inputs.forEach(i => i.addEventListener('change', updateCheckState));

    checkBtn.addEventListener('click', () => {
      const pickedDef = inputs.find(i => i.type === 'radio' && i.checked).value;
      const pickedThm = new Set(inputs.filter(i => i.type === 'checkbox' && i.checked).map(i => i.value));

      // Correct only if: right definition, every correct theorem ticked, no distractor ticked.
      const isCorrect =
        pickedDef === q.targetDefinitionId &&
        q.correctTheoremIds.every(id => pickedThm.has(id)) &&
        !q.theoremDistractors.some(id => pickedThm.has(id));

      el.querySelectorAll('.g3-option').forEach(label => {
        const input = label.querySelector('input');
        const shouldBeChosen = label.dataset.correct === 'true';
        if (input.checked) label.classList.add(shouldBeChosen ? 'correct' : 'wrong');
        else if (shouldBeChosen) label.classList.add('revealed'); // missed a correct answer
        input.disabled = true;
      });

      const feedback = el.querySelector('#g3-feedback');
      feedback.textContent = isCorrect
        ? 'מצוין! בחרת נכון את ההגדרה ואת כל המשפטים.'
        : 'לא מדויק. בירוק — מה שנבחר נכון, באדום — בחירה שגויה, באפור — משהו נכון שהחמצת.';
      feedback.className = 'g3-feedback ' + (isCorrect ? 'success' : 'fail');
      feedback.hidden = false;

      if (isCorrect) { SoundManager.playCorrect(); score++; }
      else           { SoundManager.playWrong(); }

      checkBtn.hidden = true;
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
