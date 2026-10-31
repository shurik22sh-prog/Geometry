// q6: One pair of sides that is both parallel and equal → parallelogram
const DiagramParallelogramOnePair = (() => {
  function render(cfg={}) {
    const width=500, height=320;
    const black='#1a1a1a', blue='#2D5FA6', orange='#FF8C00';
    const A=Geo.point(100,70), B=Geo.point(380,70), C=Geo.point(460,250), D=Geo.point(180,250);
    const parts=[];
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    // Only one pair (top AB and bottom DC) marked parallel and equal
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,B),1,50,10));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(D,C),1,50,10));
    parts.push(GeoRenderer.ticks(Geo.segment(A,B),{count:1,color:blue,tickLen:20,width:3}));
    parts.push(GeoRenderer.ticks(Geo.segment(D,C),{count:1,color:blue,tickLen:20,width:3}));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
