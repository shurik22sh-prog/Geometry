// c18: Inscribed angle on diameter = 90° (Thales' theorem for circles)
const DiagramCircleThales = (() => {
  function render(cfg={}) {
    const width=490, height=320;
    const black='#1a1a1a', red='#cc2222';
    const cx=245, cy=168, R=130;
    const O=Geo.point(cx,cy);
    function ptOn(deg){const a=deg*Math.PI/180;return Geo.point(cx+R*Math.cos(a),cy+R*Math.sin(a));}
    function vn(v){const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};}
    const A=Geo.point(cx-R,cy), B=Geo.point(cx+R,cy);
    const C=ptOn(-65);
    const parts=[];
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${black}" stroke-width="2"/>`);
    parts.push(GeoRenderer.segment(Geo.segment(A,B),{color:black,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:black,width:2}));
    parts.push(GeoRenderer.segment(Geo.segment(B,C),{color:black,width:2}));
    parts.push(DiagramHelpers.rightAngle(C,A,B,16,red,2.5));
    parts.push(GeoRenderer.point(O,{r:4,fill:black}));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
