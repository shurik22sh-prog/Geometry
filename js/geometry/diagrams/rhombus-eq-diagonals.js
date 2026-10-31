// q17: Rhombus with equal diagonals is a square
const DiagramRhombusEqDiagonals = (() => {
  function render(cfg={}) {
    const width=500, height=390;
    const red='#cc2222', black='#1a1a1a', blue='#2D5FA6';
    // Square rotated 45°: equal diagonals (both 290px), center (250,195)
    const A=Geo.point(250,50), B=Geo.point(395,195), C=Geo.point(250,340), D=Geo.point(105,195);
    function vn(v){const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};}
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:blue,width:2}));
    parts.push(GeoRenderer.segment(Geo.segment(B,D),{color:blue,width:2}));
    parts.push(GeoRenderer.ticks(Geo.segment(A,B),{count:1,color:blue,tickLen:14,width:2}));
    parts.push(GeoRenderer.ticks(Geo.segment(B,C),{count:1,color:blue,tickLen:14,width:2}));
    parts.push(GeoRenderer.ticks(Geo.segment(C,D),{count:1,color:blue,tickLen:14,width:2}));
    parts.push(GeoRenderer.ticks(Geo.segment(D,A),{count:1,color:blue,tickLen:14,width:2}));
    parts.push(DiagramHelpers.rightAngle(A,B,D,16,red,2));
    parts.push(DiagramHelpers.rightAngle(B,A,C,16,red,2));
    parts.push(DiagramHelpers.rightAngle(C,D,B,16,red,2));
    parts.push(DiagramHelpers.rightAngle(D,C,A,16,red,2));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
