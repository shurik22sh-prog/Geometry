// js/data/subjects.js – הנושאים העליונים באפליקציה (מסך הבחירה ב-#/)
//
// כל נושא: { key, icon, title, desc, path, accent }
// path הוא מסך הבית של הנושא. קישורי הגאומטריה הישנים (#/theorems, #/definitions,
// #/learning) נשארו בכתובתם המקורית — רק מסך הבית של הגאומטריה עבר ל-#/geometry.

const SUBJECTS = [
  {
    key: 'geometry',
    icon: '📐',
    title: 'גאומטריה',
    desc: 'משפטים, הגדרות ושרטוטים לחטיבת הביניים ולתיכון, ומשחקי למידה',
    path: '/geometry',
    accent: 'var(--accent)',
  },
  {
    key: 'normal',
    icon: '🔔',
    title: 'התפלגות נורמלית',
    desc: 'טבלת Z אינטראקטיבית, ציוני תקן ושטחים מתחת לעקומת הפעמון — כיתה י״א, 4 יח״ל',
    path: '/normal',
    accent: 'var(--subject-normal)',
  },
];
