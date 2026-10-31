// q15: Parallelogram with perpendicular diagonals is a rhombus
const DiagramParallelogramPerpDiag = (() => {
  function render(cfg={}) {
    const width=500, height=340;
    const red='#cc2222', black='#1a1a1a', orange='#FF8C00';
    // Rhombus: all sides ≈234px, slant=80, height=220
    const A=Geo.point(93,60), B=Geo.point(327,60), C=Geo.point(407,280), D=Geo.point(173,280);
    const O=Geo.point(250,170);
    function vn(v){const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};}
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:black,width:1.5}));
    parts.push(GeoRenderer.segment(Geo.segment(B,D),{color:black,width:1.5}));
    parts.push(DiagramHelpers.rightAngle(O,A,B,22,red,2.5));
    // Parallel marks: 1 chevron on top/bottom, 2 chevrons on left/right
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,B),1,0,7,11));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(D,C),1,0,7,11));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,D),2,0,7,11));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(B,C),2,0,7,11));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
