// q16: Parallelogram with two equal adjacent sides is a rhombus
const DiagramParallelogramAdjSides = (() => {
  function render(cfg={}) {
    const width=500, height=340;
    const black='#1a1a1a', blue='#2D5FA6', orange='#FF8C00';
    // Rhombus: all sides ≈234px, slant=80, height=220
    const A=Geo.point(93,60), B=Geo.point(327,60), C=Geo.point(407,280), D=Geo.point(173,280);
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(GeoRenderer.ticks(Geo.segment(A,B),{count:1,color:blue,tickLen:22,width:5}));
    // Custom horizontal tick on AD (perpendicular to ticks would be tilted; draw horizontal instead)
    const adMx=(A.x+D.x)/2, adMy=(A.y+D.y)/2;
    parts.push(`<line x1="${(adMx-11).toFixed(1)}" y1="${adMy.toFixed(1)}" x2="${(adMx+11).toFixed(1)}" y2="${adMy.toFixed(1)}" stroke="${blue}" stroke-width="5" stroke-linecap="round"/>`);
    // Parallel marks: 1 chevron on top/bottom (shifted right), 2 chevrons on left/right
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,B),1,80,7,11));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(D,C),1,80,7,11));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,D),2,70,7,11));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(B,C),2,70,7,11));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
