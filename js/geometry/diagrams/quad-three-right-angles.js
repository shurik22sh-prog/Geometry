// q11: Quadrilateral with 3 right angles is a rectangle
const DiagramQuadThreeRightAngles = (() => {
  function render(cfg={}) {
    const width=480, height=315;
    const red='#cc2222', black='#1a1a1a';
    const A=Geo.point(75,75), B=Geo.point(405,75), C=Geo.point(405,245), D=Geo.point(75,245);
    function vn(v){const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};}
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(DiagramHelpers.rightAngle(A,B,D,22,red,2.5));
    parts.push(DiagramHelpers.rightAngle(B,C,A,22,red,2.5));
    parts.push(DiagramHelpers.rightAngle(C,D,B,22,red,2.5));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
