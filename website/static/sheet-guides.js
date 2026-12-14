// Lay out the drafting sheet in viewport pixels so its stations coincide with live links.
function drawViewportGuides({camera, brand, index, entryCentre, sections, back, open}) {
  const sheet = document.getElementById('sheet');
  const ink = document.getElementById('sheet-lines');
  const fragment = document.createDocumentFragment();
  const {width, height, left, top} = sheet.getBoundingClientRect();
  const matrix = camera.getScreenCTM();
  if (!matrix || !width || !height) return;
  const point = (x, y) => ({x, y});
  const plot = (x, y) => {
    const p = new DOMPoint(x, y).matrixTransform(matrix);
    return point(p.x - left, p.y - top);
  };
  const coord = p => p.x.toFixed(2) + ' ' + p.y.toFixed(2);
  const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const size = Math.hypot(width, height);
  function element(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    fragment.append(el);
    return el;
  }
  function path(d, style = '') {
    element('path', {d, class:style});
  }
  function line(a, b, style) {
    path('M' + coord(a) + ' L' + coord(b), style);
  }
  function circle(p, r, style = '') {
    element('circle', {cx:p.x, cy:p.y, r, class:style});
  }
  function label(p, text, dimension = false) {
    element('text', {x:p.x, y:p.y, class:dimension ? 'notation dimension' : 'notation'}).textContent = text;
  }
  function horizontal(y, style) { line(point(0,y), point(width,y), style); }
  function vertical(x, style) { line(point(x,0), point(x,height), style); }
  function bearing(from, through, style, bothEnds = false) {
    const length = distance(from, through);
    if (length < 1) return;
    const dx = (through.x - from.x) * size / length;
    const dy = (through.y - from.y) * size / length;
    line(bothEnds ? point(from.x-dx, from.y-dy) : from, point(from.x+dx, from.y+dy), style);
  }
  function target(p, radius = 4) {
    circle(p, radius);
    path('M' + coord(p) + ' m-8 0 h16 m-8 -8 v16', 'secondary');
  }
  function dim(a, b, text) {
    line(a,b);
    [a,b].forEach(p => path('M' + coord(p) + ' m-3 4 l6 -8'));
    const horizontal = Math.abs(b.x-a.x) > Math.abs(b.y-a.y);
    label(point((a.x+b.x)/2 + (horizontal ? 2 : 5), (a.y+b.y)/2 - 5), text, true);
  }
  function station(link) {
    const r = link.getBoundingClientRect();
    const x = r.left-left, y = r.top-top;
    const p = point(x+r.width/2, y+r.height/2);
    const gap = 4, tick = 7;
    const x1=x-gap, x2=x+r.width+gap, y1=y-gap, y2=y+r.height+gap;
    path('M'+x1+' '+(y1+tick)+' v-'+tick+' h'+tick+
         ' M'+(x2-tick)+' '+y1+' h'+tick+' v'+tick+
         ' M'+x1+' '+(y2-tick)+' v'+tick+' h'+tick+
         ' M'+x2+' '+(y2-tick)+' v'+tick+' h-'+tick);
    return p;
  }
  const home = station(brand);
  const nav = station(index);
  const pivot = plot(entryCentre.x,entryCentre.y);
  const screenUnit = Math.hypot(matrix.a, matrix.b);
  const corners = [point(0,0),point(width,0),point(width,height),point(0,height)];
  const reach = Math.max(...corners.map(p => distance(pivot,p)));

  // A single sheet-scale arc sets out the index bearing from the home bearing.
  // The one close registration ring belongs to the apostrophe drawing itself.
  const span = distance(pivot,nav);
  const homeBearing = Math.atan2(home.y-pivot.y,home.x-pivot.x);
  const indexBearing = Math.atan2(nav.y-pivot.y,nav.x-pivot.x);
  const arcStart = point(pivot.x+span*Math.cos(homeBearing),pivot.y+span*Math.sin(homeBearing));
  const sweep = (homeBearing-indexBearing+2*Math.PI)%(2*Math.PI);
  path('M'+coord(arcStart)+' A'+span+' '+span+' 0 '+(sweep>Math.PI?1:0)+' 0 '+coord(nav),'orbit');
  const spacing = Math.max(68,span / Math.max(1,Math.round(span / Math.max(105,Math.min(165,width*.12)))));
  [home,nav].forEach(p => {
    vertical(p.x,'projector secondary');
    bearing(pivot,p,'projector',true);
    target(point(p.x,pivot.y),3);
    const angle = Math.atan2(p.y-pivot.y,p.x-pivot.x);
    for (let r=spacing; r<reach; r+=spacing) {
      const centre = point(pivot.x+r*Math.cos(angle),pivot.y+r*Math.sin(angle));
      if (centre.x < 8 || centre.x > width-8 || centre.y < 10 || centre.y > height-10) continue;
      // Short graduations mark equal intervals along this bearing.
      for (let i=-2;i<=2;i++) {
        const a=angle+i*.021;
        const tick = i === 0 ? 6 : 3;
        line(point(pivot.x+(r-tick)*Math.cos(a),pivot.y+(r-tick)*Math.sin(a)),
             point(pivot.x+(r+tick)*Math.cos(a),pivot.y+(r+tick)*Math.sin(a)));
      }
    }
  });
  horizontal(home.y,'axis secondary');
  horizontal(pivot.y,'axis');
  vertical(pivot.x,'axis');
  const mid = point(pivot.x+Math.cos(indexBearing)*spacing,pivot.y+Math.sin(indexBearing)*spacing);
  target(mid,3);
  if (span > spacing*1.5 && !open) label(point(mid.x+6,mid.y-6),Math.round(Math.abs(indexBearing)*180/Math.PI)+'°');

  if (open) {
    // Each route extends from the same entry detail through the live section title.
    sections.forEach(link => {
      const p = station(link);
      bearing(pivot,p,'axis',true);
      const y = p.y + link.getBoundingClientRect().height/2 + 5;
      horizontal(y,'projector secondary');
      const cross = point(pivot.x+(p.x-pivot.x)*.7,pivot.y+(p.y-pivot.y)*.7);
      target(cross,3);
    });
    const returnStation = station(back);
    line(pivot,returnStation,'projector');
    horizontal(returnStation.y,'secondary');
  } else {
    const leftFoot = plot(0,118), rightFoot = plot(611,118);
    const rx = 344, ry = 219;
    // Recover the actual SVG ellipse centre from the crown's chord and radii.
    const centreY = 118 + ry*Math.sqrt(1-(305.5/rx)**2);
    const centre = plot(305.5,centreY), apex = plot(305.5,centreY-ry);
    const crownRadius = rx*screenUnit;
    element('ellipse',{cx:centre.x,cy:centre.y,rx:crownRadius,ry:ry*screenUnit,class:'secondary'});
    horizontal(centre.y,'axis secondary');
    vertical(centre.x,'axis');
    horizontal(leftFoot.y,'axis');
    horizontal(apex.y,'projector secondary');
    target(centre,6);
    label(point(centre.x+10,centre.y+15),'O / CROWN');
    // Carry the original letter stems, A rake and the arch's radial set-out out to the sheet edge.
    [0,153.14,220.61,342.69,439.43,611].forEach(x => vertical(plot(x,118).x,'projector secondary'));
    bearing(plot(108.95,118),plot(130.01,60.37),'projector',true);
    bearing(plot(263.64,118),plot(242.95,70.69),'projector',true);
    for (const degree of [-72,-48,-24,24,48,72]) {
      const radian = degree * Math.PI/180;
      const onArc = plot(305.5+rx*Math.sin(radian),centreY-ry*Math.cos(radian));
      bearing(centre,onArc,'projector');
      circle(onArc,2.3);
    }
    line(home,leftFoot,'secondary');
    target(leftFoot,4);
    target(rightFoot,4);
    const dimY = leftFoot.y+(height-leftFoot.y)*.70;
    dim(point(leftFoot.x,dimY), point(rightFoot.x,dimY), '611');
    const dimX = rightFoot.x+(width-rightFoot.x)*.48;
    dim(point(dimX,apex.y), point(dimX,leftFoot.y), '118');
    // Witness marks at the projected stems keep the bottom margin tied to the plan.
    for (const [x, name] of [[153.14,'A'],[220.61,'R'],[342.69,'C'],[439.43,'H']]) {
      const along = plot(x,118).x;
      path('M'+along+' '+dimY+' m-3 3 l6 -6');
      label(point(along+5,dimY+13),name);
    }
    dim(point(home.x, home.y+(apex.y-home.y)*.35), point(pivot.x,home.y+(apex.y-home.y)*.35),
        Math.round((pivot.x-home.x)/screenUnit));
  }
  ink.replaceChildren(fragment);
  const iris = document.getElementById('sheet-iris');
  iris.setAttribute('cx',pivot.x);
  iris.setAttribute('cy',pivot.y);
  iris.setAttribute('r',reach*1.45);
}
