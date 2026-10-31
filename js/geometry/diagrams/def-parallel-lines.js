// def: ישרים מקבילים – parallel lines
const DiagramDefParallelLines = (() => {
  function render(cfg={}) {
    const width=490, height=210;
    const black='#1a1a1a', orange='#FF8C00';
    const L1 = Geo.segment(Geo.point(60, 75), Geo.point(420, 75));
    const L2 = Geo.segment(Geo.point(60, 150), Geo.point(420, 150));
    const parts = [];
    parts.push(GeoRenderer.segment(L1, {color:black, width:2.5}));
    parts.push(GeoRenderer.segment(L2, {color:black, width:2.5}));
    parts.push(DiagramHelpers.chevQuad(L1,1,0,8));
    parts.push(DiagramHelpers.chevQuad(L2,1,0,8));
    return GeoRenderer.svg(width, height, parts.join('\n'), {background:'var(--surface,#f9f9f9)', rx:10});
  }
  return {render};
})();
