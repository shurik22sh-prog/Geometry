// js/utils/normal-dist.js – פונקציות ההתפלגות הנורמלית הסטנדרטית (Φ, φ, Φ⁻¹)
//
// Φ(z) מחושבת בטור של Marsaglia:
//   Φ(z) = ½ + φ(z) · (z + z³/3 + z⁵/(3·5) + z⁷/(3·5·7) + …)
// כל האיברים חיוביים (ל-z>0), ולכן אין איבוד ספרות מביטול — דיוק של ~1e-15,
// הרבה מעבר ל-4 הספרות שבטבלאות Z. זו הפונקציה שממנה הטבלאות המודפסות נבנו.

const NormalDist = (() => {
  const INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI);

  // צפיפות: φ(z) = e^(−z²/2) / √(2π)
  function pdf(z) {
    return INV_SQRT_2PI * Math.exp(-z * z / 2);
  }

  // פונקציית ההתפלגות המצטברת: Φ(z) = P(Z ≤ z)
  function cdf(z) {
    if (z < 0) return 1 - cdf(-z);
    if (z > 8) return 1;
    let term = z, sum = z;
    for (let n = 1; n < 500; n++) {
      term *= (z * z) / (2 * n + 1);
      sum += term;
      if (term < sum * 1e-17) break;
    }
    return 0.5 + pdf(z) * sum;
  }

  // הפונקציה ההפוכה: z כך ש-Φ(z) = p  (חציה — מספיק מדויק ופשוט)
  function invCdf(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    let lo = -9, hi = 9;
    for (let i = 0; i < 100; i++) {
      const mid = (lo + hi) / 2;
      if (cdf(mid) < p) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  // ערך כפי שמופיע בטבלה: Φ(z) מעוגל ל-4 ספרות
  function tableValue(z) {
    return Math.round(cdf(z) * 10000) / 10000;
  }

  // הסתברות לפי צד: 'left' = P(Z ≤ z) = Φ(z),  'right' = P(Z ≥ z) = 1 − Φ(z)
  function prob(z, side) {
    return side === 'right' ? 1 - cdf(z) : cdf(z);
  }

  // הפוך לפי צד: z כך ש-P(Z ≤ z) = p  או  P(Z ≥ z) = p  (כלומר Φ(z) = 1 − p)
  function zFor(p, side) {
    return side === 'right' ? invCdf(1 - p) : invCdf(p);
  }

  // נוסחת ציון התקן: z = (x − μ) / σ.  find = הנעלם: 'p' | 'x' | 'mu' | 'sigma'
  // v = { x, mu, sigma, p } (רק הידועים נדרשים); side: 'left' = P(X ≤ x), 'right' = P(X ≥ x)
  // table = true: חישוב "כמו עם הטבלה" — z מעוגל ל-2 ספרות וההסתברות מעוגלת ל-4.
  // מחזיר { z, p | x | mu | sigma } או { z, error } כשהנתונים לא מתיישבים (רק בחיפוש σ).
  function solveZScore(find, v, side, table = false) {
    const round2 = z => Math.round(z * 100) / 100;
    if (find === 'p') {
      let z = (v.x - v.mu) / v.sigma;
      if (table) z = round2(z);
      const c = table ? tableValue(z) : cdf(z);
      return { z, p: side === 'right' ? 1 - c : c };
    }
    let z = zFor(v.p, side);
    if (table) z = round2(z);
    if (find === 'x')  return { z, x: v.mu + z * v.sigma };
    if (find === 'mu') return { z, mu: v.x - z * v.sigma };
    // σ = (x − μ) / z — צריך z ≠ 0, ו-x בצד הנכון של הממוצע (σ חיובית)
    if (Math.abs(z) < 1e-12) return { z, error: v.x === v.mu ? 'sigmaAny' : 'zZero' };
    const sigma = (v.x - v.mu) / z;
    if (!(sigma > 0)) return { z, error: v.x === v.mu ? 'xEqualsMu' : (z > 0 ? 'needAbove' : 'needBelow') };
    return { z, sigma };
  }

  return { pdf, cdf, invCdf, tableValue, prob, zFor, solveZScore };
})();
