// Template: Triangle
//
// Geometry: a scalene triangle (no two sides equal), optionally with a midsegment.
// Points are derived from the viewport — no hardcoded coordinates.
//
// Config:
//   width      {number}  SVG viewport width                                   (default 400)
//   height     {number}  SVG viewport height                                  (default 280)
//   midsegment {boolean} draw the segment joining the midpoints of two sides  (default false)
//                        — the given information (the points are midpoints) is marked with ticks:
//                          one tick on each half of the first side, two on each half of the second.
//
// Returns: Scene { viewport, elements[] }

const TriangleTemplate = (() => {

  function build(config) {
    const { width = 400, height = 280, midsegment = false } = config;

    // ── CONSTRAINTS → POINTS ──────────────────────────────────
    // Apex left of centre so the triangle is visibly scalene; base along the bottom margin.
    const m = 0.12;                                     // margin as a fraction of the size
    const A = Geo.point(width * 0.40, height * m);      // apex
    const B = Geo.point(width * m, height * (1 - m));   // bottom left
    const C = Geo.point(width * (1 - m), height * (1 - m)); // bottom right

    const elements = [
      seg(A, B), seg(B, C), seg(C, A),
    ];

    if (midsegment) {
      const M = mid(A, B), N = mid(A, C);
      elements.push(seg(M, N));
      elements.push(ticks(A, M, 1), ticks(M, B, 1));
      elements.push(ticks(A, N, 2), ticks(N, C, 2));
    }

    return { viewport: { width, height }, elements };
  }

  // ─────────────────────────────────────────────────────────────
  const mid = (P, Q) => Geo.point((P.x + Q.x) / 2, (P.y + Q.y) / 2);
  const seg = (P, Q) => ({ type: 'segment', geo: Geo.segment(P, Q), style: { width: 2.5 } });
  const ticks = (P, Q, count) => ({ type: 'ticks', geo: Geo.segment(P, Q), style: { count, tickLen: 16, width: 2.5 } });

  return { build };
})();

TemplateRegistry.register('triangle', TriangleTemplate);
