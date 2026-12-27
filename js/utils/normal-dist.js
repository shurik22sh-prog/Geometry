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

  // זנב עליון Q(z) = P(Z ≥ z) ל-z ≥ 0, מדויק גם בזנב הרחוק (בלי "1 − מספר קרוב ל-1"):
  // עד z = 5 — הטור של Marsaglia; מעבר לזה — השבר המשולב Q(z) = φ(z) / (z + 1/(z + 2/(z + 3/(z + …))))
  function upperTail(z) {
    if (z < 5) {
      let term = z, sum = z;
      for (let n = 1; n < 500; n++) {
        term *= (z * z) / (2 * n + 1);
        sum += term;
        if (term < sum * 1e-17) break;
      }
      return 0.5 - pdf(z) * sum;
    }
    let f = z;
    for (let k = 80; k >= 1; k--) f = z + k / f;
    return pdf(z) / f;
  }

  // פונקציית ההתפלגות המצטברת: Φ(z) = P(Z ≤ z)
  function cdf(z) {
    return z < 0 ? upperTail(-z) : 1 - upperTail(z);
  }

  // הפונקציה ההפוכה: z כך ש-Φ(z) = p. חציה בצד השמאלי (שם Φ מדויקת גם לערכים זעירים),
  // והצד הימני לפי הסימטריה z(p) = −z(1 − p).
  function invCdf(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    if (p > 0.5) return -invCdf(1 - p);
    let lo = -40, hi = 0;
    for (let i = 0; i < 200 && hi - lo > 1e-15; i++) {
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
    return side === 'right' ? cdf(-z) : cdf(z);   // P(Z ≥ z) = Φ(−z), מדויק גם בזנב
  }

  // הפוך לפי צד: z כך ש-P(Z ≤ z) = p  או  P(Z ≥ z) = p  (כלומר Φ(z) = 1 − p)
  function zFor(p, side) {
    return side === 'right' ? -invCdf(p) : invCdf(p);   // P(Z ≥ z) = p  ⇔  z = −Φ⁻¹(p)
  }

  // נוסחת ציון התקן: z = (x − μ) / σ.  find = הנעלם: 'p' | 'x' | 'mu' | 'sigma'
  // v = { x, mu, sigma, p } (רק הידועים נדרשים); side: 'left' = P(X ≤ x), 'right' = P(X ≥ x)
  // table = true: חישוב "כמו עם הטבלה" — z מעוגל ל-2 ספרות וההסתברות מעוגלת ל-4.
  // מחזיר { z, p | x | mu | sigma } או { z, error }: נתונים סותרים (בחיפוש σ) או 'range' — מספרים גדולים מדי לחישוב.
  function solveZScore(find, v, side, table = false) {
    const round2 = z => Math.round(z * 100) / 100;
    if (find === 'p') {
      let z = (v.x - v.mu) / v.sigma;
      if (table) z = round2(z);
      if (!Number.isFinite(z)) return { z, error: 'range' };
      if (table) return { z, p: side === 'right' ? 1 - tableValue(z) : tableValue(z) };   // כמו בטבלה: 1 − ערך הטבלה
      return { z, p: prob(z, side) };
    }
    let z = zFor(v.p, side);
    if (table) z = round2(z);
    const finite = (key, val) => (Number.isFinite(val) ? { z, [key]: val } : { z, error: 'range' });
    if (find === 'x')  return finite('x', v.mu + z * v.sigma);
    if (find === 'mu') return finite('mu', v.x - z * v.sigma);
    // σ = (x − μ) / z — צריך z ≠ 0, ו-x בצד הנכון של הממוצע (σ חיובית)
    if (Math.abs(z) < 1e-12) return { z, error: v.x === v.mu ? 'sigmaAny' : 'zZero' };
    const sigma = (v.x - v.mu) / z;
    if (!(sigma > 0)) return { z, error: v.x === v.mu ? 'xEqualsMu' : (z > 0 ? 'needAbove' : 'needBelow') };
    return finite('sigma', sigma);
  }

  return { pdf, cdf, invCdf, tableValue, prob, zFor, solveZScore };
})();
