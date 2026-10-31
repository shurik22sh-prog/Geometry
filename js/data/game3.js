// js/data/game3.js — שאלות למשחק "למידה 3": זיהוי הגדרה לפי שרטוט + בחירת משפטים רלוונטיים
// targetDefinitionId    — מפתח ב-DEFINITIONS (ההגדרה שהשרטוט שלה מוצג)
// definitionDistractors — מפתחות ב-DEFINITIONS (מסיחים; לא הגדרות שהן גם נכונות לשרטוט)
// correctTheoremIds     — מזהי משפטים ב-THEOREMS (id) שרלוונטיים להגדרה
// theoremDistractors    — מזהי משפטים שאינם קשורים להגדרה
// השרטוט נלקח מ-DEFINITIONS[targetDefinitionId].diagram — לא נשמר כאן.

const GAME3_QUESTIONS = [
  {
    targetDefinitionId: "ישרים_מקבילים",
    definitionDistractors: ["ישרים_מאונכים", "מרחק_נקודה_מישר", "חוצה"],
    correctTheoremIds: ["a3", "a4", "a5"],
    theoremDistractors: ["t1", "c1"]
  },
  {
    targetDefinitionId: "משולש_שווה_שוקיים",
    definitionDistractors: ["משולש_שווה_צלעות", "משולש_ישר_זווית", "דלתון"],
    correctTheoremIds: ["t15", "t16", "t17"],
    theoremDistractors: ["t22", "t26"]
  },
  {
    targetDefinitionId: "משולש_ישר_זווית",
    definitionDistractors: ["זווית_ישרה", "משולש_שווה_שוקיים", "משולש_שווה_צלעות"],
    correctTheoremIds: ["t20", "t22", "t23"],
    theoremDistractors: ["t10", "t15"]
  },
  {
    targetDefinitionId: "מלבן",
    definitionDistractors: ["מעוין", "דלתון", "טרפז"],
    correctTheoremIds: ["q8", "q9", "q10"],
    theoremDistractors: ["q13", "q22"]
  },
  {
    targetDefinitionId: "מעוין",
    definitionDistractors: ["מלבן", "דלתון", "טרפז"],
    correctTheoremIds: ["q12", "q13", "q14"],
    theoremDistractors: ["q8", "q24"]
  },
  {
    targetDefinitionId: "טרפז_שווה_שוקיים",
    definitionDistractors: ["דלתון", "מקבילית", "קטע_אמצעים_טרפז"],
    correctTheoremIds: ["q25", "q26", "c26"],
    theoremDistractors: ["q21", "q7"]
  },
  {
    targetDefinitionId: "קוטר",
    definitionDistractors: ["רדיוס", "קשת", "משיק"],
    correctTheoremIds: ["c2", "c18"],
    theoremDistractors: ["c20", "c26"]
  },
  {
    targetDefinitionId: "משיק",
    definitionDistractors: ["מיתר", "קוטר", "זווית_היקפית"],
    correctTheoremIds: ["c19", "c20", "c22"],
    theoremDistractors: ["c9", "c13"]
  },
  {
    targetDefinitionId: "קטע_אמצעים_משולש",
    definitionDistractors: ["תיכון", "גובה", "קטע_אמצעים_טרפז"],
    correctTheoremIds: ["t11", "t12", "t13"],
    theoremDistractors: ["t1", "t10"]
  },
  {
    targetDefinitionId: "משולשים_דומים",
    definitionDistractors: ["משולשים_חופפים", "תיכון", "גובה"],
    correctTheoremIds: ["t34", "t36", "t37"],
    theoremDistractors: ["t24", "t20"]
  }
];
