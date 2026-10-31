// t29: Thales extension – parallel line creates similar triangle; labels e/f on parallel sides
const DiagramTriangleThalesExtension = (() => {
  function render(cfg={}) {
    const width=440, height=375;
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
    // segment labels on sides
    parts.push(DiagramHelpers.sideLabelOut(A,D,'a',gcx,gcy,22,27,-8,12));
    parts.push(DiagramHelpers.sideLabelOut(D,B,'b',gcx,gcy,22,27));
    parts.push(DiagramHelpers.sideLabelOut(A,E,'c',gcx,gcy,22,27,0,12));
    parts.push(DiagramHelpers.sideLabelOut(E,C,'d',gcx,gcy,22,27));
    // labels e on DE, f on BC
    parts.push(DiagramHelpers.sideLabelOut(D,E,'e',gcx,gcy,22,27,0,8));
    parts.push(DiagramHelpers.sideLabelOut(B,C,'f',gcx,gcy,-22,27,0,2));
    // parallel marks
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(B,C),{color:orange,size:10,width:2.5,shift:45}));
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(D,E),{color:orange,size:10,width:2.5,shift:45}));
    // formula: a/(a+b) = c/(c+d) = e/f
    const font=`font-family="Assistant,sans-serif" font-weight="bold" font-size="30" fill="${blue}"`;
    const fy=height-62, fbar=height-48, fdenom=height-15;
    const f1x=110, f2x=215, f3x=320, eq1x=162, eq2x=268;
    const bw1=32, bw2=32, bw3=20;
    parts.push(`<text x="${f1x}" y="${fy}" text-anchor="middle" ${font}>a</text>`);
    parts.push(`<line x1="${f1x-bw1}" y1="${fbar}" x2="${f1x+bw1}" y2="${fbar}" stroke="${blue}" stroke-width="2"/>`);
    parts.push(`<text x="${f1x}" y="${fdenom}" text-anchor="middle" ${font}>a+b</text>`);
    parts.push(`<text x="${eq1x}" y="${fbar+9}" text-anchor="middle" ${font}>=</text>`);
    parts.push(`<text x="${f2x}" y="${fy}" text-anchor="middle" ${font}>c</text>`);
    parts.push(`<line x1="${f2x-bw2}" y1="${fbar}" x2="${f2x+bw2}" y2="${fbar}" stroke="${blue}" stroke-width="2"/>`);
    parts.push(`<text x="${f2x}" y="${fdenom}" text-anchor="middle" ${font}>c+d</text>`);
    parts.push(`<text x="${eq2x}" y="${fbar+9}" text-anchor="middle" ${font}>=</text>`);
    parts.push(`<text x="${f3x}" y="${fy}" text-anchor="middle" ${font}>e</text>`);
    parts.push(`<line x1="${f3x-bw3}" y1="${fbar}" x2="${f3x+bw3}" y2="${fbar}" stroke="${blue}" stroke-width="2"/>`);
    parts.push(`<text x="${f3x}" y="${fdenom}" text-anchor="middle" ${font}>f</text>`);
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
