// q2: Opposite sides of a parallelogram are parallel
const DiagramParallelogramParallel = (() => {
  function render(cfg={}) {
    const width=500, height=320;
    const black='#1a1a1a', orange='#FF8C00';
    const A=Geo.point(100,70), B=Geo.point(380,70), C=Geo.point(460,250), D=Geo.point(180,250);
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,B),1,0,10,8));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(D,C),1,0,10,8));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,D),2,0,10,8));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(B,C),2,0,10,8));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
