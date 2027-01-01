// js/utils/cards.js — "בואו נלמד": the cards, saved progress and question batches.
// Content comes from THEOREMS / DEFINITIONS / GAME2_SCENARIOS / GAME3_QUESTIONS; settings from LETS_LEARN.
// No DOM here — PageLetsLearn renders what this returns.

const Cards = (() => {
  const L = LETS_LEARN;
  const STORAGE_KEY = 'letsLearnProgress';
  const { shuffle, pickOne } = Quiz;

  // ── Topics ───────────────────────────────────────────────────────────────────
  const topicIndex = key => L.topics.findIndex(t => t.key === key);
  const theoremTopic = t =>
    topicIndex(L.theoremTopics.subcats[`${t.categoryKey}/${t.subcat}`] ?? L.theoremTopics.categories[t.categoryKey]);
  function definitionTopic(key) {
    const cat = [].concat(DEFINITIONS[key].cat)[0];
    return topicIndex(L.definitionTopics.overrides[key] ?? L.definitionTopics.cats[cat]);
  }

  // ── Cards (built once from the data) ─────────────────────────────────────────
  // First sentence of a definition — its core, without the extra notes that follow.
  function firstSentence(text) {
    const s = Quiz.plainText(text).replace(/\n/g, ' ');
    const m = s.match(/^.*?[.:](?=\s|$)/);
    return (m ? m[0] : s).trim();
  }

  let _cards = null;
  function all() {
    if (_cards) return _cards;
    const theorems = ALL_THEOREMS.map(t => ({
      id: 't:' + t.id, kind: 'theorem', ref: t, topic: theoremTopic(t),
      title: Quiz.truncate(t.text.split(/\s*וההפך:/)[0], 70),   // main clause only
      route: `/theorems/${t.categoryKey}/${THEOREMS[t.categoryKey].items.indexOf(t)}`,
    }));
    const definitions = Object.keys(DEFINITIONS).map(key => ({
      id: 'd:' + key, kind: 'definition', key, ref: DEFINITIONS[key], topic: definitionTopic(key),
      title: DEFINITIONS[key].title,
      route: `/definitions/${encodeURIComponent(key)}`,
    }));
    _cards = [...definitions, ...theorems];
    return _cards;
  }
  const byId = id => all().find(c => c.id === id);
  const cardOfTheorem = t => byId('t:' + t.id);
  const cardOfDefinition = key => byId('d:' + key);

  // ── Progress (localStorage, per device) ──────────────────────────────────────
  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (p && p.cards) return { points: p.points || 0, cards: p.cards };
    } catch (e) { /* unreadable → start fresh */ }
    return { points: 0, cards: {} };
  }
  function save(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) { /* storage off */ }
  }
  function reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* storage off */ }
  }

  const correctCount = (p, id) => p.cards[id]?.c || 0;
  function tierOf(count) {
    let tier = L.tiers[0];
    for (const t of L.tiers) if (count >= t.min) tier = t;
    return tier;
  }
  const tierIndex = count => L.tiers.indexOf(tierOf(count));

  // How many topics are open (1…topics.length). Topic i+1 opens once `share` of topic i's
  // cards reached the unlock tier.
  function unlockedCount(p) {
    const need = L.tiers.find(t => t.key === L.unlock.tier).min;
    let n = 1;
    while (n < L.topics.length) {
      const cards = all().filter(c => c.topic === n - 1);
      const done = cards.filter(c => correctCount(p, c.id) >= need).length;
      if (done / cards.length < L.unlock.share) break;
      n++;
    }
    return n;
  }

  function topicStats(p, i) {
    const cards = all().filter(c => c.topic === i);
    const counts = L.tiers.map(() => 0);
    cards.forEach(c => counts[tierIndex(correctCount(p, c.id))]++);
    return { total: cards.length, counts };
  }

  // Records one answer. Correct → +1 on every credited card; wrong → the target card is marked
  // for review (it comes back sooner). Returns the cards that moved up a tier.
  function record(p, { correct, credits, targetId, points }) {
    const upgraded = [];
    if (correct) {
      for (const id of credits) {
        const before = tierIndex(correctCount(p, id));
        p.cards[id] = { c: correctCount(p, id) + 1 };
        if (tierIndex(p.cards[id].c) > before) upgraded.push(id);
      }
      p.points += points;
    } else if (targetId) {
      p.cards[targetId] = { ...(p.cards[targetId] || { c: 0 }), review: true };
    }
    save(p);
    return upgraded;
  }

  // ── Question builders ────────────────────────────────────────────────────────
  // Each returns a question object or null when it can't be built for this card.
  // `open` = Set of topic indexes the student has unlocked; nothing outside it may appear.

  const openTheorems = open => ALL_THEOREMS.filter(t => open.has(theoremTopic(t)));
  const openDefinitions = open => Object.keys(DEFINITIONS).filter(k => open.has(definitionTopic(k)));

  const confusable = (a, b) => L.confusableDefinitions.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

  // Three other definitions, same topic first, never a special case of the answer.
  function definitionDistractors(key, open) {
    const pool = openDefinitions(open).filter(k => k !== key && !confusable(k, key));
    const topic = definitionTopic(key);
    const same = shuffle(pool.filter(k => definitionTopic(k) === topic));
    const other = shuffle(pool.filter(k => definitionTopic(k) !== topic));
    const picked = [...same, ...other].slice(0, 3);
    return picked.length === 3 ? picked : null;
  }

  function choiceQuestion(type, card, extra, options, credits) {
    return { type, targetId: card.id, credits, ...extra, options: shuffle(options) };
  }

  const builders = {
    theoremFromDiagram(card, open) {
      const t = card.ref;
      if (!Quiz.hasDiagram(t.diagram)) return null;
      const pool = openTheorems(open).filter(x => Quiz.hasDiagram(x.diagram));
      const distractors = Quiz.theoremDistractors(t, pool);
      if (!distractors) return null;
      return choiceQuestion('theoremFromDiagram', card, { diagram: Quiz.diagram(t.diagram) },
        [t, ...distractors].map(x => ({ html: Quiz.truncate(x.text), correct: x === t })), [card.id]);
    },

    // Asked about a shown shape, as in Game 2: the shape's diagram and title are on screen,
    // because many wrong statements ("all sides are equal") only make sense for a given shape.
    // True: one phrasing of the theorem (credits the card). False: a wrong statement about the
    // same shape from game2.js (points only). Only theorems of a shape that has a Game 2 scenario —
    // otherwise there would be no wrong statements and the answer would always be "true".
    trueFalse(card, open) {
      const t = card.ref;
      const shapes = GAME2_SCENARIOS.filter(sc => open.has(theoremTopic(sc.correctSource))
        && sc.correctSource.categoryKey === t.categoryKey && sc.correctSource.subcat === t.subcat);
      if (!shapes.length) return null;
      const shape = pickOne(shapes);
      const showTrue = Math.random() < 0.6;
      const statement = showTrue ? Quiz.pickTheoremText(t.text) : pickOne(shape.falseStatements);
      return { type: 'trueFalse', targetId: card.id, credits: showTrue ? [card.id] : [],
        statement, isTrue: showTrue, shapeTitle: shape.title, diagram: Quiz.game2Diagram(shape.diagramKey) };
    },

    termFromText(card, open) {
      const distractors = definitionDistractors(card.key, open);
      if (!distractors) return null;
      return choiceQuestion('termFromText', card, { statement: Parser.parseFormulas(firstSentence(card.ref.text)) },
        [card.key, ...distractors].map(k => ({ html: DEFINITIONS[k].title, correct: k === card.key })), [card.id]);
    },

    termFromDiagram(card, open) {
      if (!Quiz.hasDiagram(card.ref.diagram)) return null;
      const distractors = definitionDistractors(card.key, open);
      if (!distractors) return null;
      return choiceQuestion('termFromDiagram', card, { diagram: Quiz.diagram(card.ref.diagram) },
        [card.key, ...distractors].map(k => ({ html: DEFINITIONS[k].title, correct: k === card.key })), [card.id]);
    },

    textFromTerm(card, open) {
      const distractors = definitionDistractors(card.key, open);
      if (!distractors) return null;
      return choiceQuestion('textFromTerm', card, { term: card.ref.title },
        [card.key, ...distractors].map(k => ({ html: Parser.parseFormulas(firstSentence(DEFINITIONS[k].text)), correct: k === card.key })),
        [card.id]);
    },

    // Game 2: the shape this theorem belongs to. Fully correct → every theorem of the shape is credited.
    shapeStatements(card, open) {
      const t = card.ref;
      const sc = GAME2_SCENARIOS.find(s => open.has(theoremTopic(s.correctSource))
        && Quiz.scenarioTheorems(s).includes(t));
      const statements = sc && Quiz.game2Statements(sc);
      if (!statements) return null;
      return { type: 'shapeStatements', targetId: card.id, title: sc.title,
        diagram: Quiz.game2Diagram(sc.diagramKey), statements,
        credits: statements.filter(s => s.isCorrect).map(s => 't:' + s.theoremId) };
    },

    // Game 3: this definition + its theorems. Only questions whose every item is in an open topic.
    definitionAndTheorems(card, open) {
      const q = GAME3_QUESTIONS.find(g => g.targetDefinitionId === card.key && game3Open(g, open));
      if (!q || !Quiz.hasDiagram(card.ref.diagram)) return null;
      return { type: 'definitionAndTheorems', targetId: card.id, game3: q,
        diagram: Quiz.diagram(card.ref.diagram),
        credits: [card.id, ...q.correctTheoremIds.map(id => 't:' + id)] };
    },
  };

  function game3Open(q, open) {
    const defs = [q.targetDefinitionId, ...q.definitionDistractors];
    const thms = [...q.correctTheoremIds, ...q.theoremDistractors].map(Quiz.theoremById);
    return defs.every(k => DEFINITIONS[k] && open.has(definitionTopic(k)))
        && thms.every(t => t && open.has(theoremTopic(t)));
  }

  // Which question types fit a card kind, and how often each is chosen.
  const TYPE_WEIGHTS = {
    theorem:    { theoremFromDiagram: 3, trueFalse: 2, shapeStatements: 1.2 },
    definition: { termFromText: 2, termFromDiagram: 2, textFromTerm: 2, definitionAndTheorems: 1.2 },
  };
  const BIG_TYPES = new Set(['shapeStatements', 'definitionAndTheorems']);
  const MAX_BIG_PER_BATCH = 2;

  function weightedPick(items, weightOf) {
    const total = items.reduce((s, x) => s + weightOf(x), 0);
    let r = Math.random() * total;
    for (const x of items) { r -= weightOf(x); if (r <= 0) return x; }
    return items[items.length - 1];
  }

  // Cards to ask about: open topics only; the newest topic, cards marked for review and
  // cards not yet mastered come up more often.
  function cardWeight(p, card, newest, hasOlder) {
    const tierWeights = [3, 2, 1.5, 0.5];
    let w = tierWeights[tierIndex(correctCount(p, card.id))];
    if (p.cards[card.id]?.review) w *= 3;
    if (hasOlder && card.topic === newest) w *= 2;
    return w;
  }

  // A batch of questions. Main path (focusTopic null): every open topic, the newest one more often.
  // Topic practice (focusTopic = index, may be a topic the path hasn't opened yet): only that topic's
  // cards are asked; options may also come from the topics before it, never from later ones.
  function buildBatch(p, focusTopic = null) {
    const unlocked = unlockedCount(p);
    const upTo = focusTopic === null ? unlocked - 1 : focusTopic;
    const open = new Set(L.topics.map((_, i) => i).filter(i => i <= upTo));
    let candidates = all().filter(c => focusTopic === null ? open.has(c.topic) : c.topic === focusTopic);
    const boostNewest = focusTopic === null && unlocked > 1;
    const questions = [];
    let big = 0;

    while (questions.length < L.batchLength && candidates.length) {
      const card = weightedPick(candidates, c => cardWeight(p, c, unlocked - 1, boostNewest));
      candidates = candidates.filter(c => c !== card);

      let types = Object.entries(TYPE_WEIGHTS[card.kind]);
      if (big >= MAX_BIG_PER_BATCH) types = types.filter(([t]) => !BIG_TYPES.has(t));
      while (types.length) {
        const [type] = weightedPick(types, ([, w]) => w);
        const q = builders[type](card, open);
        if (q) {
          questions.push(q);
          if (BIG_TYPES.has(type)) big++;
          break;
        }
        types = types.filter(([t]) => t !== type);
      }
    }
    return questions;
  }

  return {
    all, byId, cardOfTheorem, cardOfDefinition, load, save, reset, record,
    tierOf, correctCount, unlockedCount, topicStats, buildBatch,
  };
})();
