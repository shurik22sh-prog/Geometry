// js/pages/lets-learn.js — "בואו נלמד"
//   #/learn                      questions in a row (main path — topics open by themselves, no level shown)
//   #/learn/cards                "הכרטיסיות שלי": one row per topic
//   #/learn/cards/:topicKey      the topic's cards + "תרגל את הנושא הזה"
//   #/learn/practice/:topicKey   questions in a row on that topic only (also a topic the path hasn't opened)
// Data/settings: LETS_LEARN (js/data/lets-learn.js). Cards, progress, question batches: Cards (js/utils/cards.js).
// Answer areas: QuizUI (js/utils/quiz-ui.js), shared with the learning games.

const PageLetsLearn = (() => {
  const L = LETS_LEARN;
  const T = L.texts;
  const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  const topicStyle = topic => `--topic-color: var(--category-${topic.color})`;
  const topicByKey = key => L.topics.findIndex(t => t.key === key);
  const plus = n => `<bdi dir="ltr">+${n}</bdi>`;   // "+10" stays in order inside Hebrew text

  // ════════════════════════════════════════════════════════════════════════════
  // Cards pages
  // ════════════════════════════════════════════════════════════════════════════

  function pips(tierIdx) {
    return `<span class="ll-pips">${[1, 2, 3].map(i => `<span class="ll-pip${i <= tierIdx ? ' on' : ''}"></span>`).join('')}</span>`;
  }

  function cardTile(p, card) {
    const tier = Cards.tierOf(Cards.correctCount(p, card.id));
    return `
      <button class="ll-card tier-${tier.key}" data-route="${card.route}" title="${tier.label}">
        <span class="ll-card-kind">${card.kind === 'theorem' ? 'משפט' : 'הגדרה'}</span>
        <span class="ll-card-title">${card.title}</span>
        ${pips(L.tiers.indexOf(tier))}
      </button>`;
  }

  // Head of a topic: icon, name, "done of total" (done = bronze or better) and the tier bar.
  function topicHead(p, i) {
    const topic = L.topics[i];
    const stats = Cards.topicStats(p, i);
    const bar = L.tiers.slice(1).map((t, k) =>
      `<span class="ll-bar-part tier-${t.key}" style="width:${stats.counts[k + 1] / stats.total * 100}%"></span>`).join('');
    return `
      <div class="ll-topic-head">
        <span class="ll-topic-icon">${topic.icon}</span>
        <span class="ll-topic-label">${topic.label}</span>
        <span class="ll-topic-count">${fill(T.cardsCount, { done: stats.total - stats.counts[0], n: stats.total })}</span>
      </div>
      <div class="ll-bar">${bar}</div>`;
  }

  function renderCardsHome(el) {
    const p = Cards.load();
    const unlocked = Cards.unlockedCount(p);
    el.innerHTML = `
      <div class="ll-page">
        <div class="ll-page-head">
          <h1>${T.myCards}</h1>
          <p>${T.cardsIntro}</p>
          <div class="ll-points">★ ${p.points} ${T.points}</div>
        </div>
        ${L.topics.map((t, i) => `
          <button class="ll-topic ll-topic-row" data-topic="${t.key}" style="${topicStyle(t)}">
            ${topicHead(p, i)}
            ${i >= unlocked ? `<div class="ll-not-in-path">${T.notInPath}</div>` : ''}
          </button>`).join('')}
        <button class="ll-reset" id="ll-reset">${T.reset}</button>
      </div>`;

    el.querySelectorAll('.ll-topic-row').forEach(b =>
      b.addEventListener('click', () => Router.navigate(`/learn/cards/${b.dataset.topic}`)));
    el.querySelector('#ll-reset').addEventListener('click', () => {
      if (!confirm(T.resetConfirm)) return;
      Cards.reset();
      renderCardsHome(el);
    });
  }

  function renderTopicCards(el, i) {
    const p = Cards.load();
    const topic = L.topics[i];
    el.innerHTML = `
      <div class="ll-page">
        <div class="ll-topic" style="${topicStyle(topic)}">
          ${topicHead(p, i)}
          ${i >= Cards.unlockedCount(p) ? `<div class="ll-not-in-path">${T.notInPath}</div>` : ''}
          <button class="ll-start" id="ll-practice">${T.practiceTopic}</button>
          <div class="ll-hint">${T.openCard}</div>
          <div class="ll-cards">${Cards.all().filter(c => c.topic === i).map(c => cardTile(p, c)).join('')}</div>
        </div>
      </div>`;

    el.querySelector('#ll-practice').addEventListener('click', () => Router.navigate(`/learn/practice/${topic.key}`));
    el.querySelectorAll('.ll-card').forEach(b => b.addEventListener('click', () => Router.navigate(b.dataset.route)));
  }

  // ════════════════════════════════════════════════════════════════════════════
  // Questions in a row (main path, or one topic)
  // ════════════════════════════════════════════════════════════════════════════

  function questionBody(q) {
    const type = L.questionTypes[q.type];
    const diagram = q.diagram ? `<div class="game-diagram">${q.diagram}</div>` : '';
    switch (q.type) {
      case 'theoremFromDiagram':
      case 'termFromDiagram':
        return `${diagram}<div class="game-question-label">${type.prompt}</div>${QuizUI.choiceHtml(q.options)}`;
      case 'termFromText':
        return `<div class="game-question-label">${type.prompt}</div>
                <div class="ll-statement">${q.statement}</div>${QuizUI.choiceHtml(q.options)}`;
      case 'textFromTerm':
        return `<div class="game-question-label">${type.prompt} <strong>${q.term}</strong>?</div>${QuizUI.choiceHtml(q.options)}`;
      case 'trueFalse':
        return `${diagram}<div class="game-question-label">${type.prompt} <strong>${q.shapeTitle}</strong>?</div>
                <div class="ll-statement">${q.statement}</div>
                ${QuizUI.choiceHtml([{ html: T.trueBtn, correct: q.isTrue }, { html: T.falseBtn, correct: !q.isTrue }], 'll-tf')}`;
      case 'shapeStatements':
        return `${diagram}${QuizUI.statementsHtml(q.title, type.prompt, q.statements, T.revealAll)}`;
      case 'definitionAndTheorems':
        return `${diagram}${QuizUI.game3Html(q.game3)}`;
    }
  }

  function bindAnswer(root, q, onAnswer) {
    if (q.type === 'shapeStatements') {
      QuizUI.bindStatements(root, { onDone: ({ found, needed, wrongs }) => onAnswer(found === needed && wrongs === 0) });
    } else if (q.type === 'definitionAndTheorems') {
      QuizUI.bindGame3(root, q.game3, onAnswer);
    } else {
      QuizUI.bindChoice(root, onAnswer, { revealCorrect: true });
    }
  }

  // focus = topic index for topic practice, null for the main path.
  function startStream(el, focus) {
    const p = Cards.load();
    const s = { p, focus, batch: [], i: 0, correct: 0, gained: 0, streak: 0, banners: [], unlocked: Cards.unlockedCount(p) };
    nextBatch(s);
    showQuestion(el, s);
  }

  function nextBatch(s) {
    s.batch = Cards.buildBatch(s.p, s.focus);
    s.i = 0; s.correct = 0; s.gained = 0;
  }

  function showQuestion(el, s) {
    const q = s.batch[s.i];
    const topic = s.focus !== null ? L.topics[s.focus] : null;
    const banners = s.banners.map(b => `<div class="ll-banner ${b.kind}">${b.text}</div>`).join('');
    s.banners = [];

    el.innerHTML = `
      <div class="ll-round">
        <div class="ll-round-top">
          ${topic
            ? `<button class="ll-top-btn" id="ll-exit">${T.exit}</button>`
            : `<button class="ll-top-btn" id="ll-cards">🃏 ${T.myCards}</button>`}
          <div class="ll-progress"><div class="ll-progress-fill" style="width:${s.i / s.batch.length * 100}%"></div></div>
          <div class="ll-round-points">★ ${s.p.points}</div>
        </div>
        ${topic ? `<div class="ll-practice-title" style="${topicStyle(topic)}">${fill(T.practiceTitle, { topic: topic.label })}</div>` : ''}
        ${banners}
        <div class="ll-qmeta"><span class="ll-qtype">${L.questionTypes[q.type].label}</span></div>
        <div class="ll-qbody">${questionBody(q)}</div>
        <div class="ll-answer">
          <div class="ll-feedback" id="ll-feedback" hidden></div>
          <button class="game-next-btn" id="ll-next" hidden>${T.next}</button>
        </div>
      </div>`;
    el.classList.add('ll-fill');   // the question fills exactly one screen — "הבא" never needs scrolling

    if (topic) el.querySelector('#ll-exit').addEventListener('click', () => Router.navigate(`/learn/cards/${topic.key}`));
    else       el.querySelector('#ll-cards').addEventListener('click', () => Router.navigate('/learn/cards'));

    bindAnswer(el.querySelector('.ll-qbody'), q, isCorrect => {
      let points = 0;
      if (isCorrect) {
        s.correct++;
        s.streak++;
        points = L.points.correct + (s.streak >= L.points.streakFrom ? L.points.streakBonus : 0);
        s.gained += points;
      } else {
        s.streak = 0;
      }
      Cards.record(s.p, { correct: isCorrect, credits: q.credits, targetId: q.targetId, points });

      el.querySelector('.ll-round-points').textContent = `★ ${s.p.points}`;
      const fb = el.querySelector('#ll-feedback');
      fb.innerHTML = isCorrect ? fill(T.correct, { p: plus(points) }) : T.wrong;
      fb.className = 'll-feedback ' + (isCorrect ? 'success' : 'fail');
      fb.hidden = false;
      el.querySelector('#ll-next').hidden = false;
    });

    el.querySelector('#ll-next').addEventListener('click', () => {
      s.i++;
      if (s.i >= s.batch.length) {
        // End of a batch: a short note above the next question instead of a stop screen.
        s.banners.push({ kind: 'score', text: fill(T.batchScore, { c: s.correct, n: s.batch.length, p: plus(s.gained) }) });
        const unlocked = Cards.unlockedCount(s.p);
        if (s.focus === null && unlocked > s.unlocked) s.banners.push({ kind: 'new', text: T.newQuestions });
        s.unlocked = unlocked;
        nextBatch(s);
      }
      showQuestion(el, s);
      window.scrollTo({ top: 0 });
    });
  }

  // ════════════════════════════════════════════════════════════════════════════

  function render(el, sub, key) {
    const i = topicByKey(key);
    if (sub === 'cards' && i >= 0)         renderTopicCards(el, i);
    else if (sub === 'cards')              renderCardsHome(el);
    else if (sub === 'practice' && i >= 0) startStream(el, i);
    else                                   startStream(el, null);
  }

  // Breadcrumb items after "בואו נלמד" (main.js adds that one).
  function crumbs(sub, key) {
    const topic = L.topics[topicByKey(key)];
    if (sub === 'cards')    return topic ? [{ label: T.myCards, path: '/learn/cards' }, { label: topic.label, path: null }]
                                         : [{ label: T.myCards, path: null }];
    if (sub === 'practice' && topic) return [{ label: T.myCards, path: '/learn/cards' },
                                             { label: topic.label, path: `/learn/cards/${topic.key}` },
                                             { label: T.practiceCrumb, path: null }];
    return [];
  }

  return { render, crumbs };
})();
