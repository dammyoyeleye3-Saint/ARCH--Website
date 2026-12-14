(() => {
  'use strict';
  const body = document.body;
  const title = document.querySelector('.folio-intro h1');
  const intro = title.closest('.folio-intro');
  const main = document.querySelector('.folio-content');
  const index = intro.querySelector('.folio-status span').textContent.trim();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const measure = document.createElement('canvas').getContext('2d');
  if (!measure) return;

  function svg(name, attributes = {}, parent) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',name);
    for (const [key,value] of Object.entries(attributes)) el.setAttribute(key,value);
    if (parent) parent.append(el);
    return el;
  }

  // The real heading supplies selection, reading order, wrapping and final ink.
  // A zero-height inline box measures the actual baseline of each printed word.
  const words = title.textContent.trim().split(/\s+/).map(word => {
    const span = document.createElement('span');
    span.className = 'folio-word';
    const baseline = document.createElement('i');
    baseline.className = 'folio-baseline';
    baseline.setAttribute('aria-hidden','true');
    span.append(document.createTextNode(word),baseline);
    return span;
  });
  title.replaceChildren(...words.flatMap((word,i) => i ? [' ',word] : [word]));

  const sheet = svg('svg',{class:'folio-sheet','aria-hidden':'true',focusable:'false'});
  const defs = svg('defs',{},sheet);
  // Presentation attributes travel with the geometry into each SVG use instance.
  const lineStyle = {fill:'none',stroke:'currentColor','stroke-width':.75};
  const hero = svg('g',{id:'folio-title-guides',...lineStyle},defs);
  const projects = svg('g',{id:'folio-plate-guides',...lineStyle},defs);
  const falloff = svg('radialGradient',{id:'folio-falloff'},defs);
  svg('stop',{offset:'.68','stop-color':'white'},falloff);
  svg('stop',{offset:'1','stop-color':'white','stop-opacity':'0'},falloff);
  const mask = svg('mask',{id:'folio-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width:0,height:0},defs);
  const lens = svg('circle',{fill:'url(#folio-falloff)'},mask);
  svg('use',{href:'#folio-title-guides',class:'paper-ink'},sheet);
  svg('use',{href:'#folio-plate-guides',class:'project-ink'},sheet);
  const reveal = svg('g',{class:'probe',mask:'url(#folio-mask)'},sheet);
  svg('use',{href:'#folio-title-guides'},reveal);
  svg('use',{href:'#folio-plate-guides'},reveal);
  const drawing = svg('g',{class:'opening-guides'},sheet);
  const trace = svg('g',{class:'title-trace'},sheet);
  body.prepend(sheet);

  const dash = {axis:'8 4 1 4',dotted:'1 3.7',projection:'5 4'};
  function path(group,d,style) {
    const line = svg('path',{d},group);
    if (style) line.setAttribute('stroke-dasharray',dash[style]);
    if (style === 'dotted') line.setAttribute('stroke-linecap','round');
    return line;
  }
  function note(group,x,y,text,dim=false) {
    svg('text',{x,y,class:dim ? 'notation dimension' : 'notation'},group).textContent=text;
  }
  function cross(group,x,y,r=4) {
    path(group,'M'+(x-r)+' '+y+' h'+2*r+' M'+x+' '+(y-r)+' v'+2*r);
  }
  function tick(group,x,y) {
    path(group,'M'+(x-3)+' '+(y+3)+' l6 -6');
  }

  let pointer = null;
  let pointerFrame = 0;
  let layoutFrame = 0;
  let radius = 100;
  let lastSize = '';
  let finishTimer;
  function finish() {
    clearTimeout(finishTimer);
    body.classList.remove('folio-drafting');
  }

  function layout() {
    layoutFrame = 0;
    const bounds = sheet.getBoundingClientRect();
    const local = el => {
      const r = el.getBoundingClientRect();
      return {left:r.left-bounds.left, right:r.right-bounds.left, top:r.top-bounds.top,
              bottom:r.bottom-bounds.top, width:r.width, height:r.height};
    };
    const width = bounds.width;
    const status = local(intro.querySelector('.folio-status'));
    const end = local(intro).bottom;
    const content = local(main);
    const css = getComputedStyle(title);
    const size = parseFloat(css.fontSize);
    const signature = [width,bounds.height,status.top,end,size,...words.map(w=>local(w).width)].join('/');
    if (!width || signature === lastSize) return;
    if (lastSize) finish();
    lastSize = signature;
    radius = Math.max(85,Math.min(140,width*.085));

    for (const layer of [hero,projects,drawing,trace]) layer.replaceChildren();
    measure.font = css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
    const cap = measure.measureText('H').actualBoundingBoxAscent || size*.7;
    const letterCount = words.reduce((n,w)=>n+w.firstChild.length,0);
    const left = content.left, right = content.right;
    const rail = Math.max(5,left*.46);
    let order = 0;
    let strokeIndex = 0;
    function setOut(d,style='') {
      path(hero,d,style);
      const line = path(drawing,d);
      line.setAttribute('pathLength','1');
      line.style.setProperty('--delay',((strokeIndex++%7)*.07)+'s');
    }

    const rows = new Map();
    for (const word of words) {
      const node = word.firstChild;
      const base = local(word.lastChild).top;
      const rowKey = Math.round(base);
      const row = rows.get(rowKey) || [];
      rows.set(rowKey,row);
      const range = document.createRange();
      for (let i=0;i<node.length;i++) {
        range.setStart(node,i);
        range.setEnd(node,i+1);
        const x = range.getBoundingClientRect().left-bounds.left;
        const character = node.textContent[i].toUpperCase();
        const metrics = measure.measureText(character);
        const glyph = {character, x:x-metrics.actualBoundingBoxLeft, right:x+metrics.actualBoundingBoxRight, base};
        row.push(glyph);
        const t = order++ / Math.max(1,letterCount-1);
        const ink = svg('text',{x,y:base,'font-size':size,'font-family':css.fontFamily,'font-weight':css.fontWeight},trace);
        ink.textContent = character;
        ink.style.setProperty('--outline-run',Math.ceil(size*3.7)+'px');
        ink.style.setProperty('--draw-at',(.36+t*.56)+'s');
        ink.style.setProperty('--fill-at',(1.64+t*.54)+'s');
      }
    }

    const first = rows.values().next().value[0];
    const home = local(document.querySelector('.masthead .brand img'));
    const back = local(main.querySelector('.collective-link'));
    const backY = back.top+back.height/2;
    const homeX = home.left+home.width/2;
    const headerTag = local(document.querySelector('.page-id'));
    path(hero,'M'+homeX+' 0 V'+backY+' H'+rail+' V'+end,'axis');
    path(hero,'M0 '+(home.bottom+5)+' H'+width,'dotted');
    path(hero,'M'+(headerTag.right-2)+' 0 V'+end,'projection');
    cross(hero,homeX,backY);
    path(hero,'M'+left+' '+(back.bottom+4)+' H'+back.right+' L'+first.x+' '+(first.base-cap),'projection');
    let rowIndex=0;
    for (const row of rows.values()) {
      const base = row[0].base, top = base-cap, mid = base-cap/2;
      const start = row[0].x, stop = row[row.length-1].right;
      const leading = Math.min(16,cap*.15);
      setOut('M0 '+top+' H'+width);
      setOut('M0 '+mid+' H'+width,'axis');
      setOut('M0 '+base+' H'+width);
      for (const glyph of row) {
        setOut('M'+glyph.x+' '+(top-leading)+' V'+(base+leading),'projection');
        path(hero,'M'+glyph.right+' '+(top-leading*.55)+' V'+(base+leading*.55),'dotted');
      }
      const round = row.find(g=>'ODBCGPRU'.includes(g.character));
      if (round) {
        const small = 'BPR'.includes(round.character);
        const rx = (round.right-round.x)/2, ry = cap*(small ? .27 : .5);
        const cx = round.x+rx, cy = top+ry;
        svg('ellipse',{cx,cy,rx,ry,'stroke-dasharray':dash.dotted,'stroke-linecap':'round'},hero);
        const r = ry+leading;
        setOut('M'+(cx-r)+' '+cy+' A'+r+' '+r+' 0 0 1 '+cx+' '+(cy-r)+' H'+Math.min(right,cx+rx+leading),'projection');
        cross(hero,cx,cy);
      }
      const slope = row.find(g=>'AWV'.includes(g.character));
      if (slope) {
        const a = slope.character==='A';
        const w = slope.right-slope.x;
        const xBase = slope.x + (a?0:w*.24), xTop = slope.x+(a?w*.45:0);
        const dx = (xTop-xBase)*leading/cap;
        setOut('M'+(xBase-dx)+' '+(base+leading)+' L'+(xTop+dx)+' '+(top-leading),'axis');
      }
      if (rowIndex++ === 0) {
        const marginX = stop+(right-stop)*.52;
        if (right-stop>72) {
          setOut('M'+marginX+' '+top+' V'+base,'projection');
          tick(hero,marginX,top); tick(hero,marginX,base);
          note(hero,marginX+6,mid-4,Math.round(cap),true);
        }
        const dimY = top-leading;
        setOut('M'+start+' '+dimY+' H'+stop);
        tick(hero,start,dimY); tick(hero,stop,dimY);
        if (size>62) note(hero,stop+7,dimY+2,index+' / A–A');
      }
    }
    const overviewBottom = local(intro.querySelector('.overview')).bottom;
    const datum = overviewBottom + (end-overviewBottom)*.55;
    path(hero,'M0 '+datum+' H'+width,'dotted');
    for (const x of [rail,left,right]) {
      path(hero,'M'+x+' '+status.top+' V'+end,'projection');
      cross(hero,x,datum);
    }

    // Continue the title datums at real project frames, outside the image area.
    const articles = [...main.querySelectorAll('.project')];
    const footer = local(document.querySelector('.folio-footer'));
    path(projects,'M'+rail+' '+end+' V'+footer.bottom+' M'+right+' '+end+' V'+footer.top,'projection');
    for (const article of articles) {
      const head=local(article.querySelector('.project-heading'));
      const y=head.top+head.height*.53;
      path(projects,'M0 '+y+' H'+width,'dotted');
      cross(projects,rail,y);
      for (const figure of article.querySelectorAll('.plate')) {
        const frame=local(figure.firstElementChild);
        const gap=4, tickSize=8;
        for (const [x,sx] of [[frame.left-gap,-1],[frame.right+gap,1]]) {
          for (const [y,sy] of [[frame.top-gap,-1],[frame.bottom+gap,1]]) {
            path(projects,'M'+(x+sx*tickSize)+' '+y+' H'+x+' v'+sy*tickSize);
          }
        }
        path(projects,'M'+rail+' '+frame.top+' H'+frame.left+' M'+frame.right+' '+frame.bottom+' H'+width,'axis');
      }
    }
    const nav = main.querySelector('.continue');
    const navBox=local(nav);
    path(projects,'M'+rail+' '+navBox.top+' H'+right,'dotted');
    for (const link of nav.querySelectorAll('a')) {
      const r=local(link.querySelector('span'));
      path(projects,'M'+r.left+' '+navBox.top+' V'+(r.bottom+8)+' h'+Math.min(r.width+6,70),'projection');
      cross(projects,r.left,navBox.top,3);
    }
    paintPointer();
  }

  function paintPointer() {
    pointerFrame=0;
    if (!pointer) { mask.setAttribute('width',0); return; }
    const bounds=sheet.getBoundingClientRect();
    const x=pointer.x-bounds.left, y=pointer.y-bounds.top;
    mask.setAttribute('x',x-radius);
    mask.setAttribute('y',y-radius);
    mask.setAttribute('width',radius*2);
    mask.setAttribute('height',radius*2);
    lens.setAttribute('cx',x); lens.setAttribute('cy',y); lens.setAttribute('r',radius);
  }
  function queuePointer() {
    if (!pointerFrame) pointerFrame=requestAnimationFrame(paintPointer);
  }
  function resetPointer() { pointer=null; queuePointer(); }
  function track(event) { pointer={x:event.clientX,y:event.clientY}; queuePointer(); }
  window.addEventListener('pointermove',track,{passive:true});
  window.addEventListener('pointerdown',track,{passive:true});
  window.addEventListener('pointerup',event=>{ if (event.pointerType==='touch') resetPointer(); });
  window.addEventListener('pointercancel',resetPointer);
  window.addEventListener('blur',resetPointer);
  document.documentElement.addEventListener('pointerleave',resetPointer);
  window.addEventListener('scroll',()=>{ if (pointer) queuePointer(); },{passive:true});

  layout();
  if (!motion.matches && window.scrollY < intro.offsetHeight) {
    body.classList.add('folio-drafting');
    finishTimer=setTimeout(finish,2870);
  }
  motion.addEventListener('change',finish);
  window.addEventListener('pageshow',e=>{ if (e.persisted) finish(); });
  const watcher = new ResizeObserver(()=>{
    if (!layoutFrame) layoutFrame=requestAnimationFrame(layout);
  });
  [body,main,title,...main.querySelectorAll('.project')].forEach(el=>watcher.observe(el));
})();
