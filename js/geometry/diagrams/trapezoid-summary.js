const DiagramTrapezoidSummary = (() => {
  function render(cfg={}) {
    const width=490, height=530;
    const black='#1a1a1a', orange='#FF8C00', green='#16a34a', red='#cc2222', blue='#2D5FA6';

    function ra(Vx, Vy, d1x, d1y, d2x, d2y, sq=14) {
      const p1x=(Vx+d1x*sq).toFixed(1), p1y=(Vy+d1y*sq).toFixed(1);
      const p2x=(Vx+d1x*sq+d2x*sq).toFixed(1), p2y=(Vy+d1y*sq+d2y*sq).toFixed(1);
      const p3x=(Vx+d2x*sq).toFixed(1), p3y=(Vy+d2y*sq).toFixed(1);
      return `<polyline points="${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}" fill="none" stroke="${red}" stroke-width="2" stroke-linejoin="miter"/>`;
    }
    function mkArc(V,P1,P2,r){
      const d1=Geo.vecNormalize(Geo.vecFromPoints(V,P1));
      const d2=Geo.vecNormalize(Geo.vecFromPoints(V,P2));
      return Geo.angleArc(V,Geo.point(V.x+d1.x*r,V.y+d1.y*r),Geo.point(V.x+d2.x*r,V.y+d2.y*r),r);
    }

    const parts=[];

    // ── MAIN TRAPEZOID ────────────────────────────────────────────────────────
    const TL=Geo.point(150,80), TR=Geo.point(280,80);
    const BR=Geo.point(465,255), BL=Geo.point(70,255);
    [Geo.segment(TL,TR),Geo.segment(TR,BR),Geo.segment(BR,BL),Geo.segment(BL,TL)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2.5})));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(TL,TR),1,-28,13));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(BL,BR),1,-65,13));

    parts.push(GeoRenderer.label(Geo.point(215,62),'בסיס',{size:20,bold:true,color:green}));
    parts.push(GeoRenderer.label(Geo.point(268,268),'בסיס',{size:20,bold:true,color:green}));

    const llMx=(TL.x+BL.x)/2, llMy=(TL.y+BL.y)/2;
    const angLL=(Math.atan2(TL.y-BL.y, TL.x-BL.x)*180/Math.PI).toFixed(1);
    parts.push(`<text transform="translate(${llMx.toFixed(1)},${llMy.toFixed(1)}) rotate(${angLL})" text-anchor="middle" dy="-12" font-size="20" font-weight="bold" fill="${green}" font-family="Assistant,sans-serif">שוק</text>`);

    const rlMx=(TR.x+BR.x)/2, rlMy=(TR.y+BR.y)/2;
    const angRL=(Math.atan2(BR.y-TR.y, BR.x-TR.x)*180/Math.PI).toFixed(1);
    parts.push(`<text transform="translate(${rlMx.toFixed(1)},${rlMy.toFixed(1)}) rotate(${angRL})" text-anchor="middle" dy="-12" font-size="20" font-weight="bold" fill="${green}" font-family="Assistant,sans-serif">שוק</text>`);

    // Angle labels on main trapezoid
    const mcx=(TL.x+TR.x+BR.x+BL.x)/4, mcy=(TL.y+TR.y+BR.y+BL.y)/4;
    parts.push(DiagramHelpers.inwardLabel(mcx,mcy, BL, 'α',      30, 22));
    parts.push(DiagramHelpers.inwardLabel(mcx,mcy, BR, 'β',      42, 22));
    parts.push(DiagramHelpers.inwardLabel(mcx,mcy, TL, '180−α',  38, 17, -4));
    parts.push(DiagramHelpers.inwardLabel(mcx,mcy, TR, '180−β',  24, 17,  0, -7));

    parts.push(`<line x1="30" y1="286" x2="460" y2="286" stroke="#ccc" stroke-width="1"/>`);

    // ── RIGHT-ANGLE TRAPEZOID (left, small) ──────────────────────────────────
    const rTL=Geo.point(30,310), rTR=Geo.point(195,310);
    const rBL=Geo.point(30,460), rBR=Geo.point(225,460);
    [Geo.segment(rTL,rTR),Geo.segment(rTR,rBR),Geo.segment(rBR,rBL),Geo.segment(rBL,rTL)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2})));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(rTL,rTR),1,0,10));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(rBL,rBR),1,0,10));
    parts.push(ra(rTL.x,rTL.y, 1,0, 0,1, 13));
    parts.push(ra(rBL.x,rBL.y, 1,0, 0,-1, 13));
    // Angle labels: α at rBR, 180−α at rTR
    const rcx=(rTL.x+rTR.x+rBR.x+rBL.x)/4, rcy=(rTL.y+rTR.y+rBR.y+rBL.y)/4;
    parts.push(DiagramHelpers.inwardLabel(rcx,rcy, rBR, 'α',     22, 16,  2));
    parts.push(DiagramHelpers.inwardLabel(rcx,rcy, rTR, '180−α', 16, 14,  3, -12));
    parts.push(`<text x="127" y="497" text-anchor="middle" font-size="18" font-weight="bold" fill="${green}" font-family="Assistant,sans-serif">טרפז ישר זווית</text>`);

    // ── ISOSCELES TRAPEZOID (right, small) ───────────────────────────────────
    const iTL=Geo.point(280,310), iTR=Geo.point(440,310);
    const iBL=Geo.point(248,460), iBR=Geo.point(470,460);
    [Geo.segment(iTL,iTR),Geo.segment(iTR,iBR),Geo.segment(iBR,iBL),Geo.segment(iBL,iTL)].forEach(s=>
      parts.push(GeoRenderer.segment(s,{color:black,width:2})));
    // Blue diagonals
    parts.push(GeoRenderer.segment(Geo.segment(iTL,iBR),{color:blue,width:1.8}));
    parts.push(GeoRenderer.segment(Geo.segment(iTR,iBL),{color:blue,width:1.8}));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(iTL,iTR),1,0,10));
    parts.push(DiagramHelpers.chevQuad(Geo.segment(iBL,iBR),1,0,10));
    parts.push(GeoRenderer.ticks(Geo.segment(iBL,iTL),{count:1,color:blue,tickLen:14,width:2.5}));
    parts.push(GeoRenderer.ticks(Geo.segment(iBR,iTR),{count:1,color:blue,tickLen:14,width:2.5}));
    parts.push(GeoRenderer.angleArc(mkArc(iBL,iBR,iTL,30),{color:red,strokeOnly:true,strokeWidth:2}));
    parts.push(GeoRenderer.angleArc(mkArc(iBR,iBL,iTR,30),{color:red,strokeOnly:true,strokeWidth:2}));
    parts.push(GeoRenderer.angleArc(mkArc(iTL,iBL,iTR,20),{color:red,strokeOnly:true,strokeWidth:2}));
    parts.push(GeoRenderer.angleArc(mkArc(iTL,iBL,iTR,28),{color:red,strokeOnly:true,strokeWidth:2}));
    parts.push(GeoRenderer.angleArc(mkArc(iTR,iBR,iTL,20),{color:red,strokeOnly:true,strokeWidth:2}));
    parts.push(GeoRenderer.angleArc(mkArc(iTR,iBR,iTL,28),{color:red,strokeOnly:true,strokeWidth:2}));
    parts.push(`<text x="359" y="497" text-anchor="middle" font-size="18" font-weight="bold" fill="${green}" font-family="Assistant,sans-serif">טרפז שווה שוקיים</text>`);

    return GeoRenderer.svg(width,height,parts.join('\n'),{background:'var(--surface,#f9f9f9)',rx:10});
  }
  return {render};
})();
