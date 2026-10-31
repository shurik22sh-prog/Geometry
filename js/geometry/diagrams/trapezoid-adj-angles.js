// q24: Adjacent angles on the same leg in a trapezoid sum to 180°
const DiagramTrapezoidAdjAngles = (() => {
  function render(cfg={}) {
    const width=490, height=310;
    const red='#cc2222', black='#1a1a1a';
    const TL=Geo.point(90,80), TR=Geo.point(320,80), BR=Geo.point(465,255), BL=Geo.point(50,255);
    // centroid for inward label placement
    const cx=(TL.x+TR.x+BR.x+BL.x)/4, cy=(TL.y+TR.y+BR.y+BL.y)/4;
    const parts=[];
    [Geo.segment(TL,TR),Geo.segment(TR,BR),Geo.segment(BR,BL),Geo.segment(BL,TL)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(TL,TR),1,0,7));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(BL,BR),1,0,7));
    parts.push(DiagramHelpers.inwardLabel(cx,cy,TL,'180 - α',36,20,-3));
    parts.push(DiagramHelpers.inwardLabel(cx,cy,BL,'α',38,24));
    parts.push(DiagramHelpers.inwardLabel(cx,cy,BR,'β',38,24));
    parts.push(DiagramHelpers.inwardLabel(cx,cy,TR,'180 - β',36,20,-10));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
