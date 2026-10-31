// q19: Quadrilateral with 4 equal sides and 4 right angles is a square
const DiagramSquareDefinition = (() => {
  function render(cfg={}) {
    const width=380, height=355;
    const red='#cc2222', black='#1a1a1a', blue='#2D5FA6';
    const A=Geo.point(70,65), B=Geo.point(310,65), C=Geo.point(310,305), D=Geo.point(70,305);
    function vn(v){const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};}
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.ticks(s,{count:1,color:blue,tickLen:20,width:3})));
    parts.push(DiagramHelpers.rightAngle(A,B,D,16,red,2.5));
    parts.push(DiagramHelpers.rightAngle(B,C,A,16,red,2.5));
    parts.push(DiagramHelpers.rightAngle(C,D,B,16,red,2.5));
    parts.push(DiagramHelpers.rightAngle(D,A,C,16,red,2.5));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
