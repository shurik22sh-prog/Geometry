// t11, t13–t14: midpoint segment in a triangle (parallel to opposite side)
const DiagramTriangleMidpointSegment = (() => {
  function render(cfg={}) {
    const width=440, height=300;
    const lColor=cfg.lColor??'#1a1a1a', blue='#2D5FA6', orange='#FF8C00';
    const A=Geo.point(80,250), B=Geo.point(380,250), C=Geo.point(200,55);
    const M=Geo.point((A.x+C.x)/2,(A.y+C.y)/2);
    const N=Geo.point((B.x+C.x)/2,(B.y+C.y)/2);
    const parts=[];
    parts.push(GeoRenderer.segment(Geo.segment(A,B),{color:lColor,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(B,C),{color:lColor,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:lColor,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(M,N),{color:lColor,width:2.5}));
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(A,B),{color:orange,size:10,width:2.5}));
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(M,N),{color:orange,size:10,width:2.5}));
    // Horizontal tick marks parallel to MN
    parts.push(DiagramHelpers.hTickMark(A,M,1,blue));
    parts.push(DiagramHelpers.hTickMark(M,C,1,blue));
    parts.push(DiagramHelpers.hTickMark(B,N,2,blue));
    parts.push(DiagramHelpers.hTickMark(N,C,2,blue));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
