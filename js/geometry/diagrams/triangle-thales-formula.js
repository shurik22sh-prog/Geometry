// t27: Thales theorem with a/b = c/d formula below
const DiagramTriangleThalesFormula = (() => {
  function render(cfg={}) {
    const width=440, height=370;
    const lColor=cfg.lColor??'#1a1a1a', blue='#2D5FA6', orange='#FF8C00';
    const A=Geo.point(220,52), B=Geo.point(60,255), C=Geo.point(380,255);
    const t=0.42;
    const D=Geo.point(A.x+t*(B.x-A.x), A.y+t*(B.y-A.y));
    const E=Geo.point(A.x+t*(C.x-A.x), A.y+t*(C.y-A.y));
    const gcx=(A.x+B.x+C.x)/3, gcy=(A.y+B.y+C.y)/3;
    const parts=[];
    // triangle
    parts.push(GeoRenderer.segment(Geo.segment(A,B),{color:lColor,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(B,C),{color:lColor,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:lColor,width:2.5}));
    // parallel line DE (black)
    parts.push(GeoRenderer.segment(Geo.segment(D,E),{color:lColor,width:2.5}));
    // segment labels
    parts.push(DiagramHelpers.sideLabelOut(A,D,'a',gcx,gcy,22,27,-8,12));
    parts.push(DiagramHelpers.sideLabelOut(D,B,'b',gcx,gcy,22,27));
    parts.push(DiagramHelpers.sideLabelOut(A,E,'c',gcx,gcy,22,27,0,12));
    parts.push(DiagramHelpers.sideLabelOut(E,C,'d',gcx,gcy,22,27));
    // parallel marks
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(B,C),{color:orange,size:10,width:2.5}));
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(D,E),{color:orange,size:10,width:2.5}));
    // formula: a/b = c/d as fractions
    const font=`font-family="Assistant,sans-serif" font-weight="bold" font-size="30" fill="${blue}"`;
    const fy=height-58, fbar=height-44, fdenom=height-11;
    const f1x=175, f2x=265, eqx=220;
    const bw=22;
    parts.push(`<text x="${f1x}" y="${fy}" text-anchor="middle" ${font}>a</text>`);
    parts.push(`<line x1="${f1x-bw}" y1="${fbar}" x2="${f1x+bw}" y2="${fbar}" stroke="${blue}" stroke-width="2.2"/>`);
    parts.push(`<text x="${f1x}" y="${fdenom}" text-anchor="middle" ${font}>b</text>`);
    parts.push(`<text x="${eqx}" y="${fbar+8}" text-anchor="middle" ${font}>=</text>`);
    parts.push(`<text x="${f2x}" y="${fy}" text-anchor="middle" ${font}>c</text>`);
    parts.push(`<line x1="${f2x-bw}" y1="${fbar}" x2="${f2x+bw}" y2="${fbar}" stroke="${blue}" stroke-width="2.2"/>`);
    parts.push(`<text x="${f2x}" y="${fdenom}" text-anchor="middle" ${font}>d</text>`);
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
