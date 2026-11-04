// js/data/game3.js — שאלות למשחק "למידה 3": זיהוי הגדרה לפי שרטוט + בחירת משפטים רלוונטיים
//
// GAME3_LEVELS — הרמות שמוצגות בתפריט הבחירה. רמה נבחרת כוללת את כל השאלות שה-level שלהן קטן או שווה לה.
//   רמה 1: ישרים מקבילים וזוויות, משולשים (הגדרות בסיסיות, חפיפה, דמיון)
//   רמה 2: משולש ישר זווית וכל המרובעים (מקבילית, מלבן, מעוין, טרפז...)
//   רמה 3: מעגלים
//
// GAME3_QUESTIONS:
// level                 — הרמה הנמוכה ביותר שבה השאלה מופיעה (1, 2 או 3)
// targetDefinitionId    — מפתח ב-DEFINITIONS (ההגדרה שהשרטוט שלה מוצג)
// definitionDistractors — מפתחות ב-DEFINITIONS (מסיחים; לא הגדרות שהן גם נכונות לשרטוט)
// correctTheoremIds     — מזהי משפטים ב-THEOREMS (id) שרלוונטיים להגדרה
// theoremDistractors    — מזהי משפטים שאינם קשורים להגדרה
// השרטוט נלקח מ-DEFINITIONS[targetDefinitionId].diagram — לא נשמר כאן.
// כלל: שאלה לא מכילה שום פריט (הגדרה או משפט, גם לא כמסיח) מנושא של רמה גבוהה משלה —
//       בפרט משפטי/הגדרות מעגלים רק ברמה 3, ומרובעים/משולש ישר זווית רק מרמה 2.

const GAME3_LEVELS = [
  { level: 1, label: 'רמה 1: חומר עד כיתה ח׳' },
  { level: 2, label: 'רמה 2: חומר עד כיתה ט׳' },
  { level: 3, label: 'רמה 3: חומר עד כיתה י׳ (כל החומר)' }
];

const GAME3_QUESTIONS = [
  // ── רמה 1: ישרים מקבילים, משולשים ──
  {
    level: 1,
    targetDefinitionId: "ישרים_מקבילים",
    definitionDistractors: ["ישרים_מאונכים", "מרחק_נקודה_מישר", "חוצה"],
    correctTheoremIds: ["a3", "a4", "a5"],
    theoremDistractors: ["t1", "t10"]
  },
  {
    level: 1,
    targetDefinitionId: "משולש_שווה_שוקיים",
    definitionDistractors: ["משולש_שווה_צלעות", "תיכון", "גובה"],
    correctTheoremIds: ["t15", "t16", "t17"],
    theoremDistractors: ["t10", "t26"]
  },
  {
    level: 1,
    targetDefinitionId: "קטע_אמצעים_משולש",
    definitionDistractors: ["תיכון", "גובה", "חוצה_זווית"],
    correctTheoremIds: ["t11", "t12", "t13"],
    theoremDistractors: ["t1", "t10"]
  },
  {
    level: 1,
    targetDefinitionId: "משולשים_חופפים",
    definitionDistractors: ["משולש_שווה_צלעות", "תיכון", "גובה"],
    correctTheoremIds: ["t24", "t25", "t26"],
    theoremDistractors: ["t7", "t10"]
  },
  {
    level: 1,
    targetDefinitionId: "משולשים_דומים",
    definitionDistractors: ["משולשים_חופפים", "תיכון", "גובה"],
    correctTheoremIds: ["t34", "t36", "t37"],
    theoremDistractors: ["t24", "t10"]
  },

  // ── רמה 2: משולש ישר זווית ומרובעים ──
  {
    level: 2,
    targetDefinitionId: "משולש_ישר_זווית",
    definitionDistractors: ["זווית_ישרה", "משולש_שווה_שוקיים", "משולש_שווה_צלעות"],
    correctTheoremIds: ["t20", "t22", "t23"],
    theoremDistractors: ["t10", "t15"]
  },
  {
    level: 2,
    targetDefinitionId: "מקבילית",
    definitionDistractors: ["טרפז", "דלתון", "קטע_אמצעים_טרפז"],
    correctTheoremIds: ["q2", "q4", "q5"],
    theoremDistractors: ["q13", "q22"]
  },
  {
    level: 2,
    targetDefinitionId: "מלבן",
    definitionDistractors: ["מעוין", "דלתון", "טרפז"],
    correctTheoremIds: ["q8", "q9", "q10"],
    theoremDistractors: ["q13", "q22"]
  },
  {
    level: 2,
    targetDefinitionId: "מעוין",
    definitionDistractors: ["מלבן", "דלתון", "טרפז"],
    correctTheoremIds: ["q12", "q13", "q14"],
    theoremDistractors: ["q8", "q24"]
  },
  {
    level: 2,
    targetDefinitionId: "טרפז_שווה_שוקיים",
    definitionDistractors: ["דלתון", "מקבילית", "קטע_אמצעים_טרפז"],
    correctTheoremIds: ["q25", "q26"],
    theoremDistractors: ["q21", "q7"]
  },

  // ── רמה 3: מעגלים ──
  {
    level: 3,
    targetDefinitionId: "קוטר",
    definitionDistractors: ["רדיוס", "קשת", "משיק"],
    correctTheoremIds: ["c2", "c18"],
    theoremDistractors: ["c20", "c26"]
  },
  {
    level: 3,
    targetDefinitionId: "משיק",
    definitionDistractors: ["מיתר", "קוטר", "זווית_היקפית"],
    correctTheoremIds: ["c19", "c20", "c22"],
    theoremDistractors: ["c9", "c13"]
  }
];
