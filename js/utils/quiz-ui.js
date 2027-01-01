// js/utils/quiz-ui.js — the answer areas shared by the learning games (PageLearning) and
// "בואו נלמד" (PageLetsLearn). Each part is an html string (written once by the page) plus a
// bind function the page calls after rendering. Sounds are played here, so both behave the same.

const QuizUI = (() => {

  // ── Single choice: options [{ html, correct }] ───────────────────────────────
  function choiceHtml(options, extraClass = '') {
    return `
      <div class="game-options ${extraClass}">
        ${options.map(o => `<button class="game-option" data-correct="${o.correct}">${o.html}</button>`).join('')}
      </div>`;
  }

  // onAnswer(isCorrect) after the first click. revealCorrect: also mark the right option after a miss.
  function bindChoice(root, onAnswer, { revealCorrect = false } = {}) {
    const buttons = [...root.querySelectorAll('.game-option')];
    let answered = false;
    buttons.forEach(btn => btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const isCorrect = btn.dataset.correct === 'true';
      btn.classList.add(isCorrect ? 'correct' : 'wrong');
      if (!isCorrect && revealCorrect) buttons.find(b => b.dataset.correct === 'true')?.classList.add('correct');
      buttons.forEach(b => { b.disabled = true; });
      isCorrect ? SoundManager.playCorrect() : SoundManager.playWrong();
      onAnswer(isCorrect);
    }));
  }

  // ── Mark all the true statements (Game 2) ────────────────────────────────────
  // statements [{ text, isCorrect }]. The actions row holds the "reveal" button; a page may append
  // its own "next" button to `.game2-actions`.
  function statementsHtml(title, prompt, statements, revealLabel) {
    return `
      <div class="game2-title">${title}</div>
      <div class="game2-label">${prompt}</div>
      <div class="game2-statements">
        ${statements.map(s => `<button class="game2-stmt" data-correct="${s.isCorrect}">${s.text}</button>`).join('')}
      </div>
      <div class="game2-actions">
        <button class="game2-reveal-btn">${revealLabel}</button>
      </div>`;
  }

  // onFind(found, needed) on each true statement found; onDone({ found, needed, wrongs }) once,
  // when the reveal button is pressed (the missed ones get `revealed`). Each click is marked at once,
  // but finding the last true statement does NOT end the question (owner's request): the student
  // decides they're done — until then they can still pick a wrong one.
  function bindStatements(root, { onFind = () => {}, onDone }) {
    const buttons = [...root.querySelectorAll('.game2-stmt')];
    const reveal = root.querySelector('.game2-reveal-btn');
    const needed = buttons.filter(b => b.dataset.correct === 'true').length;
    let found = 0, wrongs = 0, done = false;

    function finish() {
      if (done) return;
      done = true;
      buttons.forEach(b => {
        if (b.dataset.correct === 'true' && !b.classList.contains('correct')) b.classList.add('revealed');
        b.disabled = true;
      });
      reveal.disabled = true;
      onDone({ found, needed, wrongs });
    }

    buttons.forEach(btn => btn.addEventListener('click', () => {
      if (done || btn.disabled) return;
      btn.disabled = true;
      if (btn.dataset.correct === 'true') {
        btn.classList.add('correct');
        found++;
        SoundManager.playCorrect();
        onFind(found, needed);
      } else {
        btn.classList.add('wrong');
        wrongs++;
        SoundManager.playWrong();
      }
    }));
    reveal.addEventListener('click', finish);
  }

  // ── Definition + its theorems (Game 3) ───────────────────────────────────────
  function g3Option(type, name, id, html, isCorrect) {
    return `
      <label class="g3-option" data-correct="${isCorrect}">
        <input type="${type}" name="${name}" value="${id}">
        <span>${html}</span>
      </label>`;
  }

  // q = a GAME3_QUESTIONS entry. Both columns are re-shuffled on every render.
  function game3Html(q) {
    const defOptions = Quiz.shuffle([
      { id: q.targetDefinitionId, correct: true },
      ...q.definitionDistractors.map(id => ({ id, correct: false })),
    ]);
    const thmOptions = Quiz.shuffle([
      ...q.correctTheoremIds.map(id => ({ id, correct: true })),
      ...q.theoremDistractors.map(id => ({ id, correct: false })),
    ]);
    return `
      <div class="g3-columns">
        <div class="g3-col">
          <div class="g3-col-title">מה מתואר בשרטוט?</div>
          ${defOptions.map(o => g3Option('radio', 'g3-def', o.id, DEFINITIONS[o.id].title, o.correct)).join('')}
        </div>
        <div class="g3-col">
          <div class="g3-col-title">אילו משפטים רלוונטיים להגדרה? (אפשר לסמן כמה)</div>
          ${thmOptions.map(o => g3Option('checkbox', 'g3-thm', o.id, Quiz.cleanText(Quiz.theoremById(o.id).text), o.correct)).join('')}
        </div>
      </div>
      <div class="g3-feedback" hidden></div>
      <button class="game-next-btn g3-check" disabled>בדוק תשובה</button>`;
  }

  // The check button is enabled once a definition AND at least one theorem are chosen.
  // Strict scoring: right definition, every correct theorem ticked, no distractor ticked.
  // onChecked(isCorrect) after checking; the check button hides itself.
  function bindGame3(root, q, onChecked) {
    const inputs   = [...root.querySelectorAll('.g3-option input')];
    const checkBtn = root.querySelector('.g3-check');

    inputs.forEach(i => i.addEventListener('change', () => {
      const hasDef = inputs.some(x => x.type === 'radio'    && x.checked);
      const hasThm = inputs.some(x => x.type === 'checkbox' && x.checked);
      checkBtn.disabled = !(hasDef && hasThm);
    }));

    checkBtn.addEventListener('click', () => {
      const pickedDef = inputs.find(i => i.type === 'radio' && i.checked).value;
      const pickedThm = new Set(inputs.filter(i => i.type === 'checkbox' && i.checked).map(i => i.value));
      const isCorrect =
        pickedDef === q.targetDefinitionId &&
        q.correctTheoremIds.every(id => pickedThm.has(id)) &&
        !q.theoremDistractors.some(id => pickedThm.has(id));

      root.querySelectorAll('.g3-option').forEach(label => {
        const input = label.querySelector('input');
        const shouldBeChosen = label.dataset.correct === 'true';
        if (input.checked) label.classList.add(shouldBeChosen ? 'correct' : 'wrong');
        else if (shouldBeChosen) label.classList.add('revealed'); // missed a correct answer
        input.disabled = true;
      });

      const feedback = root.querySelector('.g3-feedback');
      feedback.textContent = isCorrect
        ? 'מצוין! בחרת נכון את ההגדרה ואת כל המשפטים.'
        : 'לא מדויק. בירוק — מה שנבחר נכון, באדום — בחירה שגויה, באפור — משהו נכון שהחמצת.';
      feedback.className = 'g3-feedback ' + (isCorrect ? 'success' : 'fail');
      feedback.hidden = false;

      isCorrect ? SoundManager.playCorrect() : SoundManager.playWrong();
      checkBtn.hidden = true;
      onChecked(isCorrect);
    });
  }

  return { choiceHtml, bindChoice, statementsHtml, bindStatements, game3Html, bindGame3 };
})();
