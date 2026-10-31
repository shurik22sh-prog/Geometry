// q23: quadrilateral with one pair of parallel sides is a trapezoid
const DiagramTrapezoidQ23 = (() => {
  function render(cfg={}) {
    const width=490, height=295;
    const black='#1a1a1a', orange='#FF8C00';

    const parts=[];
    const TL=Geo.point(150,80), TR=Geo.point(280,80);
    const BR=Geo.point(465,255), BL=Geo.point(70,255);
    [Geo.segment(TL,TR),Geo.segment(TR,BR),Geo.segment(BR,BL),Geo.segment(BL,TL)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(Geo.point(148,80), Geo.point(202,80)),1,0,13));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(Geo.point(170,255), Geo.point(202,255)),1,0,13));

    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
