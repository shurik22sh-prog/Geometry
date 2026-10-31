// Rectangle summary: sides, diagonals, equal-side ticks, diagonal half ticks, chevrons, right angle marks
const DiagramRectangleSummary = (() => {
  function render(cfg={}) {
    const width=525, height=340;
    const red=cfg.color??'#cc2222', blue='#2D5FA6', orange='#FF8C00', black='#1a1a1a';

    const A=Geo.point(80,75), B=Geo.point(420,75), C=Geo.point(420,245), D=Geo.point(80,245);
    const M=Geo.point((A.x+C.x)/2,(A.y+C.y)/2); // diagonals' intersection (250, 160)

    const parts=[];

    // Sides
    [Geo.segment(A,B),Geo.segment(B,C),Geo.segment(C,D),Geo.segment(D,A)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));

    // Diagonals (equal, solid)
    parts.push(GeoRenderer.segment(Geo.segment(A,C),{color:black,width:1.5}));
    parts.push(GeoRenderer.segment(Geo.segment(B,D),{color:black,width:1.5}));

    // Opposite equal sides: AB & DC → 1 tick; AD & BC → 2 ticks
    parts.push(GeoRenderer.ticks(Geo.segment(A,B),{count:1,color:blue,tickLen:14,width:2.5}));
    parts.push(GeoRenderer.ticks(Geo.segment(D,C),{count:1,color:blue,tickLen:14,width:2.5}));
    parts.push(GeoRenderer.ticks(Geo.segment(A,D),{count:2,color:blue,tickLen:14,width:2.5}));
    parts.push(GeoRenderer.ticks(Geo.segment(B,C),{count:2,color:blue,tickLen:14,width:2.5}));

    // All 4 diagonal halves equal (AM = MC = BM = MD) → 3 ticks each
    parts.push(GeoRenderer.ticks(Geo.segment(A,M),{count:3,color:blue,tickLen:11,width:2}));
    parts.push(GeoRenderer.ticks(Geo.segment(M,C),{count:3,color:blue,tickLen:11,width:2}));
    parts.push(GeoRenderer.ticks(Geo.segment(B,M),{count:3,color:blue,tickLen:11,width:2}));
    parts.push(GeoRenderer.ticks(Geo.segment(M,D),{count:3,color:blue,tickLen:11,width:2}));

    // Parallel sides chevrons: AB||DC (1 chevron each), AD||BC (2 chevrons each)
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,B),1, 50,8,13));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(D,C),1,-50,8,13));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(A,D),2, 35,8,13));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(B,C),2, 35,8,13));

    // Right angles at all 4 corners
    parts.push(DiagramHelpers.rightAngle(A,B,D,16,red,2.5));
    parts.push(DiagramHelpers.rightAngle(B,A,C,16,red,2.5));
    parts.push(DiagramHelpers.rightAngle(C,B,D,16,red,2.5));
    parts.push(DiagramHelpers.rightAngle(D,A,C,16,red,2.5));

    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
