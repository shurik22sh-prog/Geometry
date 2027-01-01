// js/data/lets-learn.js — "בואו נלמד": שאלות ברצף + כרטיסייה לכל משפט ולכל הגדרה
//
// המסך הראשי: שאלות ברצף, בלי בחירת נושא — הנושאים נפתחים מעצמם (התלמיד לא רואה רמה).
// "הכרטיסיות שלי": כל משפט וכל הגדרה הם כרטיסייה; תשובה נכונה על שאלה שקשורה אליה ממלאת אותה
// (אפור → ברונזה → כסף → זהב); טעות לא נותנת ניקוד ולא מורידה כלום, אבל הכרטיסייה תחזור מוקדם יותר.
// הנושאים נפתחים לפי הסדר, וכל נושא מצטרף לקודמים (לא מחליף אותם). מתוך הכרטיסיות אפשר לתרגל
// נושא אחד — גם נושא שעוד לא נפתח:
//   ישרים וזוויות → + משולשים → + מרובעים ומשולש ישר זווית → + מעגלים.
// התוכן עצמו (משפטים, הגדרות, שאלות המשחקים) לא מועתק לכאן — הוא נקרא מ-theorems.js,
// definitions.js, game2.js ו-game3.js.

const LETS_LEARN = {
  title: 'בואו נלמד',
  intro: 'עונים על שאלות — והכרטיסיות של המשפטים וההגדרות מתמלאות, עד זהב.',

  // color = the matching --category-<color> variable in base.css
  topics: [
    { key: 'lines',     label: 'ישרים וזוויות',              icon: '∠', color: 'angles' },
    { key: 'triangles', label: 'משולשים',                     icon: '△', color: 'triangles' },
    { key: 'quads',     label: 'מרובעים ומשולש ישר זווית',   icon: '▱', color: 'quadrilaterals' },
    { key: 'circles',   label: 'מעגלים',                      icon: '○', color: 'circles' },
  ],

  // נושא של משפט: לפי הקטגוריה ב-THEOREMS, ותת-קטגוריה שחורגת ממנה.
  theoremTopics: {
    categories: { angles: 'lines', triangles: 'triangles', quadrilaterals: 'quads', circles: 'circles' },
    subcats:    { 'triangles/right': 'quads' },
  },
  // נושא של הגדרה: לפי cat ב-DEFINITIONS (כשיש כמה — הראשון), והחריגים.
  definitionTopics: {
    cats:      { lines: 'lines', triangles: 'triangles', quads: 'quads', circles: 'circles' },
    overrides: { 'משולש_ישר_זווית': 'quads' },
  },

  // מושגים שלא יופיעו כמסיחים זה של זה, כי אחד הוא מקרה פרטי של השני
  // (ריבוע הוא גם מלבן — אז "מלבן" יכול להיחשב תשובה נכונה לשרטוט של ריבוע).
  // או שהשרטוט של אחד מראה גם את השני (בשרטוט של ישרים מאונכים רואים זווית ישרה).
  confusableDefinitions: [
    ['מלבן', 'ריבוע'], ['מעוין', 'ריבוע'],
    ['מקבילית', 'מלבן'], ['מקבילית', 'מעוין'], ['מקבילית', 'ריבוע'],
    ['דלתון', 'מעוין'], ['דלתון', 'ריבוע'],
    ['טרפז', 'טרפז_שווה_שוקיים'],
    ['משולש_שווה_שוקיים', 'משולש_שווה_צלעות'],
    ['מיתר', 'קוטר'],
    ['ישרים_מאונכים', 'זווית_ישרה'],
    ['גובה', 'ישרים_מאונכים'], ['גובה', 'זווית_ישרה'],
  ],

  // דרגות הכרטיסייה לפי מספר התשובות הנכונות עליו.
  tiers: [
    { key: 'none',   label: 'עוד לא',  min: 0 },
    { key: 'bronze', label: 'ברונזה',  min: 1 },
    { key: 'silver', label: 'כסף',     min: 3 },
    { key: 'gold',   label: 'זהב',     min: 5 },
  ],
  // הנושא הבא נפתח כשבנושא האחרון שנפתח לפחות share מהקלפים הגיעו לדרגה tier.
  unlock: { tier: 'silver', share: 0.5 },

  batchLength: 10,   // כל 10 שאלות מופיעה הודעה קצרה עם התוצאה
  points: { correct: 10, streakBonus: 5, streakFrom: 3 },   // בונוס מהתשובה הנכונה השלישית ברצף

  // סוגי השאלות: prompt = מה מוצג, label = כותרת קצרה מעל השאלה.
  questionTypes: {
    theoremFromDiagram: { label: 'מה המשפט?',        prompt: 'לאיזה משפט מתאים השרטוט?' },
    trueFalse:          { label: 'נכון או לא נכון?', prompt: 'האם המשפט נכון לגבי' },
    termFromText:       { label: 'מה המושג?',        prompt: 'איזה מושג מוגדר כך?' },
    termFromDiagram:    { label: 'מה בשרטוט?',       prompt: 'איזה מושג מתואר בשרטוט?' },
    textFromTerm:       { label: 'מה ההגדרה?',       prompt: 'מה ההגדרה של' },
    shapeStatements:    { label: 'אילו משפטים נכונים?', prompt: 'סמנו את כל המשפטים הנכונים:' },
    definitionAndTheorems: { label: 'זהה את ההגדרה',  prompt: '' },
  },

  texts: {
    myCards:       'הכרטיסיות שלי',
    points:        'נקודות',
    next:          'הבא ›',
    trueBtn:       'נכון',
    falseBtn:      'לא נכון',
    correct:       'נכון! {p}',                         // {p} = "+10" (kept left-to-right)
    wrong:         'לא נכון — הכרטיסייה תחזור בהמשך.',
    batchScore:    '{c} מתוך {n} נכונות · {p} נקודות',
    newQuestions:  'מעולה! מעכשיו יהיו גם שאלות חדשות',
    cardsIntro:    'כל משפט וכל הגדרה הם כרטיסייה. הצבע מראה כמה פעמים עניתם עליה נכון.',
    cardsCount:    '{done} מתוך {n}',
    notInPath:     'עוד לא הגעתם לנושא הזה בשאלות — אפשר לתרגל אותו כבר עכשיו',
    practiceTopic: 'תרגל את הנושא הזה',
    practiceTitle: 'תרגול: {topic}',
    practiceCrumb: 'תרגול',
    revealAll:     'סיימתי',
    openCard:      'לחצו על כרטיסייה כדי לקרוא את המשפט או ההגדרה',
    exit:          'סיום תרגול',
    reset:         'אפס התקדמות',
    resetConfirm:  'למחוק את כל ההתקדמות? אי אפשר לבטל.',
  },
};
