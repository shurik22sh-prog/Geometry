// q29: Segment from midpoint of one leg, parallel to bases, is the mid-segment
const DiagramTrapezoidMidsegmentFromMid = (() => {
  function render(cfg={}) {
    const width=490, height=320;
    const black='#1a1a1a', blue='#2D5FA6', orange='#FF8C00';
    const TL=Geo.point(150,80), TR=Geo.point(280,80), BR=Geo.point(465,255), BL=Geo.point(70,255);
    const ML=Geo.point((TL.x+BL.x)/2,(TL.y+BL.y)/2);
    const MR=Geo.point((TR.x+BR.x)/2,(TR.y+BR.y)/2);
    const parts=[];
    [Geo.segment(TL,TR),Geo.segment(TR,BR),Geo.segment(BR,BL),Geo.segment(BL,TL)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(GeoRenderer.segment(Geo.segment(ML,MR),{color:black,width:2}));
    // Horizontal tick marks on left leg halves (parallel to bases)
    parts.push(DiagramHelpers.hTickMark(BL,ML,1,blue,14,3.5));
    parts.push(DiagramHelpers.hTickMark(ML,TL,1,blue,14,3.5));
    // Chevrons on all three parallel lines
    parts.push(DiagramHelpers.chevQuad(Geo.segment(TL,TR),1,0,10));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(ML,MR),1,0,10));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(BL,BR),1,0,10));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
