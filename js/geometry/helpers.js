// js/geometry/helpers.js – shared SVG mark helpers, extracted from per-file duplicates in js/geometry/diagrams/
// See ARCHITECTURE.md §4.3. Only helpers actually migrated so far are exported here.

const DiagramHelpers = (() => {
  function vn(v) {
    const l = Math.hypot(v.x, v.y);
    return { x: v.x / l, y: v.y / l };
  }

  // Right-angle square mark at vertex V, between directions V→t1 and V→t2.
  // color/strokeWidth are explicit params (not a closure default) because the
  // 17 original copies differed on both across files.
  function rightAngle(V, t1, t2, sq, color, strokeWidth) {
    const d1 = vn({ x: t1.x - V.x, y: t1.y - V.y });
    const d2 = vn({ x: t2.x - V.x, y: t2.y - V.y });
    const p1 = { x: V.x + d1.x * sq, y: V.y + d1.y * sq };
    const p2 = { x: p1.x + d2.x * sq, y: p1.y + d2.y * sq };
    const p3 = { x: V.x + d2.x * sq, y: V.y + d2.y * sq };
    return `<polyline points="${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}"/>`;
  }

  // Orange parallel-line chevron, centered on `seg` (optionally shifted along it by `shift`).
  // Covers the "options-object" chevron(seg, {color,size,width,shift}={}) call signature
  // used by the triangle-midpoint-*/triangle-thales-* files. `shift` defaults to 0, which
  // reproduces the 5 files whose local chevron() never had a shift param at all — this is
  // a strict superset, not a behavior change. NOT used for the positional chev(seg,n,shift)
  // family found in quadrilateral/trapezoid files — those differ in gap/multi-chevron logic
  // and are kept as a separate helper (not migrated yet).
  function chevronOptions(seg, {color='#FF8C00', size=10, width=2.5, shift=0}={}) {
    const dx=seg.p2.x-seg.p1.x, dy=seg.p2.y-seg.p1.y, l=Math.hypot(dx,dy);
    const ux=dx/l, uy=dy/l;
    const nx=-uy, ny=ux;
    const cx=(seg.p1.x+seg.p2.x)/2 + ux*shift, cy=(seg.p1.y+seg.p2.y)/2 + uy*shift;
    const x1=(cx-ux*size+nx*size).toFixed(1), y1=(cy-uy*size+ny*size).toFixed(1);
    const x2=cx.toFixed(1),                   y2=cy.toFixed(1);
    const x3=(cx-ux*size-nx*size).toFixed(1), y3=(cy-uy*size-ny*size).toFixed(1);
    return `<polyline points="${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  // Orange parallel-line chevron(s), positional-args family: chev(seg, n=1, shift=0) with
  // sz/gap hardcoded per-file (not params) in the originals. Covers Group A of the audit —
  // parallelogram-adj-sides/eq-diagonals/right-angle/summary, rectangle-summary — whose loop
  // body, direction math, and output template are byte-identical; only sz/gap literals differed.
  // sz/gap have no meaningful default (every file used a different pair) so every call site
  // passes them explicitly. color/strokeWidth never varied across this group, so their
  // defaults are relied upon rather than passed. NOT used for the other chev() signature
  // families (chev(seg,n=1) with no shift, chev(seg) with no loop, chev(mx,my) point-based,
  // etc.) — those are structurally different and will get their own helper(s).
  function chevQuad(seg, n=1, shift=0, sz=10, gap=14, color='#FF8C00', strokeWidth=2.5) {
    const dx=seg.p2.x-seg.p1.x, dy=seg.p2.y-seg.p1.y, l=Math.hypot(dx,dy);
    const ux=dx/l, uy=dy/l, nx=-uy, ny=ux;
    const results=[];
    for(let i=0;i<n;i++){
      const off=(i-(n-1)/2)*gap;
      const cx=(seg.p1.x+seg.p2.x)/2+ux*(shift+off), cy=(seg.p1.y+seg.p2.y)/2+uy*(shift+off);
      results.push(`<polyline points="${(cx-ux*sz+nx*sz).toFixed(1)},${(cy-uy*sz+ny*sz).toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)} ${(cx-ux*sz-nx*sz).toFixed(1)},${(cy-uy*sz-ny*sz).toFixed(1)}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>`);
    }
    return results.join('\n');
  }

  // Fixed rightward-pointing chevron centered at (mx, my) — used only where the parallel
  // lines being marked are horizontal, so no direction/rotation math is needed (unlike
  // chevQuad, which aligns to an arbitrary segment). Byte-identical in both source files
  // (co-interior-angles.js, parallel-transversal.js): sz=8, color='#FF8C00', width=2.5
  // never varied, so no params beyond the point.
  function chevHorizontal(mx, my) {
    const sz=8, c='#FF8C00', w=2.5;
    return `<polyline points="${(mx-sz).toFixed(1)},${(my-sz).toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)} ${(mx-sz).toFixed(1)},${(my+sz).toFixed(1)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  // a/A = l2/L2 style fraction formula below a similarity diagram. Byte-identical across
  // all 3 source files (triangle-similarity-median/-bisector/-altitude.js) — fixed
  // x-coordinates (210/300/255), fixed color/font, no per-file variation at all.
  function fracFormula(l1, L1, l2, L2, fy) {
    const c='#2D5FA6', f=34;
    return `<text x="210" y="${fy}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${l1}</text>
<line x1="193" y1="${fy+14}" x2="227" y2="${fy+14}" stroke="${c}" stroke-width="2"/>
<text x="210" y="${fy+47}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${L1}</text>
<text x="255" y="${fy+20}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">=</text>
<text x="300" y="${fy}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${l2}</text>
<line x1="283" y1="${fy+14}" x2="317" y2="${fy+14}" stroke="${c}" stroke-width="2"/>
<text x="300" y="${fy+47}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${L2}</text>`;
  }

  // Label placed to the left of the p1→p2 direction (perpendicular offset, not centroid-
  // outward — see ARCHITECTURE.md note on sideLabel for the distinction). Byte-identical
  // across both source files (triangle-similarity-median/-bisector.js).
  function leftLabel(p1, p2, text, offset=20, size=22, nx=0, ny=0) {
    const mx=(p1.x+p2.x)/2, my=(p1.y+p2.y)/2;
    const dx=p2.x-p1.x, dy=p2.y-p1.y, len=Math.hypot(dx,dy);
    return GeoRenderer.label(Geo.point(mx-(dy/len)*offset+nx, my+(dx/len)*offset+ny), text, {color:'#2D5FA6', size, bold:true});
  }

  // Text label pushed from vertex V toward center point (cx,cy) — used for angle labels
  // inside a shape. Takes cx,cy as explicit params (the form trapezoid-summary.js already
  // used, since it labels two different sub-shapes with different centers);
  // trapezoid-adj-angles.js's call sites now pass its module-level cx,cy explicitly too —
  // same value, just no longer a closure. Color hardcoded '#cc2222', identical in both
  // source files. direction="ltr" is required — otherwise RTL page direction reverses
  // expressions like "180 - α".
  function inwardLabel(cx, cy, V, text, offset, size, nudgeY=0, nudgeX=0) {
    const red='#cc2222';
    const dx=cx-V.x, dy=cy-V.y, len=Math.hypot(dx,dy);
    const x=(V.x+(dx/len)*offset+nudgeX).toFixed(1), y=(V.y+(dy/len)*offset+nudgeY).toFixed(1);
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="Assistant,sans-serif" font-weight="bold" font-size="${size}" fill="${red}" direction="ltr">${text}</text>`;
  }

  // Horizontal tick mark(s) centered at the midpoint of p1→p2, stacked via `n`/`gap` like
  // chevQuad. Superset of two originals: triangle-midpoint-segment.js's loop-based
  // hTick(p1,p2,n,color,len=9,gap=9) (width hardcoded 3) and trapezoid-midsegment-from-mid.js's
  // single-line hTick(p1,p2) (len=14, width=3.5, color hardcoded blue, no loop/n at all).
  // `width` is placed before `gap` in the param list (gap only matters when n>1) so the
  // single-line callers can pass n,color,len,width without needing to also specify gap.
  function hTickMark(p1, p2, n=1, color, len=9, width=3, gap=9) {
    const mx=(p1.x+p2.x)/2, my=(p1.y+p2.y)/2;
    const lines=[];
    for(let i=0; i<n; i++){
      const off=(i-(n-1)/2)*gap;
      lines.push(`<line x1="${(mx-len).toFixed(1)}" y1="${(my+off).toFixed(1)}" x2="${(mx+len).toFixed(1)}" y2="${(my+off).toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`);
    }
    return lines.join('\n');
  }

  // Label pushed outward from center point (gcx,gcy) toward the midpoint of p1→p2, with an
  // optional fine-tune nudge (dx,dy) applied after the outward push. Superset of the
  // "outward-from-center" sideLabel family (triangle-thales*, triangle-similarity*,
  // triangle-30-60-90, triangle-angle-bisector-theorem — 10 files total): gcx/gcy become
  // explicit params (some originals closed over them), color defaults to '#2D5FA6' (never
  // varied), offset/size are always passed explicitly per-call since neither had a reliable
  // shared default across files. NOT used for circle-tangent-quad.js — its local sideLabel
  // pre-rounds coordinates to 1 decimal before building the point, which is NOT equivalent to
  // this helper (GeoRenderer.label itself only rounds to 3 decimals), so it's excluded and
  // left as-is. NOT used for trapezoid-midsegment-length.js's sideLabel either — that one is a
  // different algorithm entirely (perpendicular-to-segment, same shape as leftLabel).
  function sideLabelOut(p1, p2, text, gcx, gcy, offset, size, dx=0, dy=0, color='#2D5FA6') {
    const mx=(p1.x+p2.x)/2, my=(p1.y+p2.y)/2;
    const odx=mx-gcx, ody=my-gcy, len=Math.hypot(odx,ody);
    return GeoRenderer.label(Geo.point(mx+(odx/len)*offset+dx, my+(ody/len)*offset+dy), text, {color, size, bold:true});
  }

  return { rightAngle, chevronOptions, chevQuad, chevHorizontal, fracFormula, leftLabel, inwardLabel, hTickMark, sideLabelOut };
})();
