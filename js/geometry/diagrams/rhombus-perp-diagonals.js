// q13: Diagonals of a rhombus are perpendicular
const DiagramRhombusPerpDiagonals = (() => {
  function render(cfg={}) {
    const width=490, height=350;
    const red='#cc2222', black='#1a1a1a';
    const A=Geo.point(245,55), B=Geo.point(405,175), C=Geo.point(245,295), D=Geo.point(85,175);
    const O=Geo.point(245,175);
    function vn(v){const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};}
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:black,width:1.5}));
    parts.push(GeoRenderer.segment(Geo.segment(B,D),{color:black,width:1.5}));
    parts.push(DiagramHelpers.rightAngle(O,A,B,20,red,2.5));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
