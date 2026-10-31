// game2-parallelogram.js — minimal parallelogram: chevrons only
const DiagramGame2Parallelogram = (() => {
  const orange = '#FF8C00', black = '#1a1a1a';

  function render(cfg={}) {
    const w=420, h=240;
    const A=Geo.point(70,55), B=Geo.point(290,55), C=Geo.point(350,185), D=Geo.point(130,185);
    const segs = [Geo.segment(A,B), Geo.segment(B,C), Geo.segment(C,D), Geo.segment(D,A)];
    const parts = segs.map(s => GeoRenderer.segment(s, {color:black, width:2.5}));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,B),1,0,8,13), DiagramHelpers.chevQuad(Geo.segment(D,C),1,0,8,13));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(B,C),2,0,8,13), DiagramHelpers.chevQuad(Geo.segment(A,D),2,0,8,13));
    return GeoRenderer.svg(w, h, parts.join('\n'), {background:'var(--surface,#f9f9f9)', rx:10});
  }

  return {render};
})();
