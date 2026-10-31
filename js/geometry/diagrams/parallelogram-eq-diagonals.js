// q9: Parallelogram with equal diagonals is a rectangle
const DiagramParallelogramEqDiagonals = (() => {
  function render(cfg={}) {
    const width=500, height=320;
    const black='#1a1a1a', blue='#2D5FA6', orange='#FF8C00';
    const A=Geo.point(80,75), B=Geo.point(420,75), C=Geo.point(420,245), D=Geo.point(80,245);
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:blue,width:2}));
    parts.push(GeoRenderer.segment(Geo.segment(B,D),{color:blue,width:2}));
    // parallel marks: 1 chevron on top/bottom, 2 chevrons on left/right
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,B),1,0,10,14));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(D,C),1,0,10,14));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,D),2,0,10,14));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(B,C),2,0,10,14));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
