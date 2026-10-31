// q18: Rectangle with equal adjacent sides is a square
const DiagramRectangleAdjSides = (() => {
  function render(cfg={}) {
    const width=480, height=370;
    const red='#cc2222', black='#1a1a1a', blue='#2D5FA6';
    // Square: all sides 240px
    const A=Geo.point(120,65), B=Geo.point(360,65), C=Geo.point(360,305), D=Geo.point(120,305);
    function vn(v){const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};}
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(GeoRenderer.ticks(Geo.segment(A,B),{count:1,color:blue,tickLen:32,width:5}));
    parts.push(GeoRenderer.ticks(Geo.segment(A,D),{count:1,color:blue,tickLen:32,width:5}));
    parts.push(DiagramHelpers.rightAngle(A,B,D,16,red,2));
    parts.push(DiagramHelpers.rightAngle(B,C,A,16,red,2));
    parts.push(DiagramHelpers.rightAngle(C,D,B,16,red,2));
    parts.push(DiagramHelpers.rightAngle(D,A,C,16,red,2));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
