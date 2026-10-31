// t27–t30: Thales theorem – line parallel to one side divides other two sides proportionally
const DiagramTriangleThales = (() => {
  function render(cfg={}) {
    const width=440, height=300;
    const lColor=cfg.lColor??'#1a1a1a', blue='#2D5FA6', orange='#FF8C00';
    // A at top, B and C at base
    const A=Geo.point(220,52), B=Geo.point(60,255), C=Geo.point(380,255);
    // D on AB, E on AC – at 42% of the way from A (higher position)
    const t=0.42;
    const D=Geo.point(A.x+t*(B.x-A.x), A.y+t*(B.y-A.y));
    const E=Geo.point(A.x+t*(C.x-A.x), A.y+t*(C.y-A.y));
    // centroid for outward label offsets
    const cx=(A.x+B.x+C.x)/3, cy=(A.y+B.y+C.y)/3;
    const parts=[];
    // triangle
    parts.push(GeoRenderer.segment(Geo.segment(A,B),{color:lColor,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(B,C),{color:lColor,width:2.5}));
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:lColor,width:2.5}));
    // parallel line DE (black)
    parts.push(GeoRenderer.segment(Geo.segment(D,E),{color:lColor,width:2.5}));
    // segment labels: AD=a, DB=b on left; AE=c, EC=d on right
    parts.push(DiagramHelpers.sideLabelOut(A,D,'a',cx,cy,30,27,0,12));
    parts.push(DiagramHelpers.sideLabelOut(D,B,'b',cx,cy,22,27));
    parts.push(DiagramHelpers.sideLabelOut(A,E,'c',cx,cy,30,27,0,12));
    parts.push(DiagramHelpers.sideLabelOut(E,C,'d',cx,cy,22,27));
    // parallel marks on BC and DE
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(B,C),{color:orange,size:10,width:2.5}));
    parts.push(DiagramHelpers.chevronOptions(Geo.segment(D,E),{color:orange,size:10,width:2.5}));
    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
