(() => {
  'use strict';
  const q = selector => document.querySelector(selector);
  const body = document.body;
  const drawing = q('#drawing');
  const camera = q('#camera');
  const quiet = q('#quiet-guides');
  const letters = q('#letters');
  const lens = q('#lens');
  const sheetLens = q('#sheet-lens');
  const sheet = q('#sheet');
  const entry = q('#entry');
  const nav = q('.section-compass');
  const choices = [...nav.querySelectorAll('a')];
  const leaders = [...q('.menu-leaders').children];
  const back = q('.back-drawing');
  const topLink = q('#head-index');
  const coordinates = q('#coords');
  const glyph = q('#glyph-quote');
  const mark = {
    x: glyph.x.baseVal.value + glyph.width.baseVal.value / 2,
    y: glyph.y.baseVal.value + glyph.height.baseVal.value / 2,
    width: glyph.width.baseVal.value
  };
  const homeScale = 1.62;
  const homeCentre = { x: 700, y: 356 };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 650px)');
  const clamp = value => Math.min(1, Math.max(0, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  let current = 0;
  let requested = location.hash === '#index';
  let moving = false;
  let animation = 0;
  let pointerFrame = 0;
  let pointer;
  let layoutFrame = 0;

  function layoutSheet() {
    layoutFrame = 0;
    if (moving) return;
    drawViewportGuides({
      camera, brand:q('.brand img'), index:topLink, entryCentre:mark,
      sections:choices, back, open:requested
    });
    const scale = Math.hypot(camera.getScreenCTM().a,camera.getScreenCTM().b);
    const radius = Math.min(145,Math.max(96,sheet.clientWidth*.085));
    sheetLens.setAttribute('r',radius);
    lens.setAttribute('r',radius / scale);
    if (pointer) paintPointer();
  }
  function queueLayout() {
    if (!layoutFrame) layoutFrame = requestAnimationFrame(layoutSheet);
  }
  function revealSheet(x, y) {
    const rect = sheet.getBoundingClientRect();
    sheetLens.setAttribute('cx',x - rect.left);
    sheetLens.setAttribute('cy',y - rect.top);
  }

  // The camera starts in the full drawing. The same geometry supplies the enlarged detail.
  function cameraPose(t) {
    const detailWidth = compact.matches ? 192 : 148;
    const s = mix(homeScale, detailWidth / mark.width, t);
    const cx = mix(homeCentre.x + (mark.x-305.5)*homeScale, 704, t);
    const cy = mix(homeCentre.y + (mark.y-60)*homeScale, 350.3, t);
    camera.setAttribute('transform', 'matrix(' + s + ' 0 0 ' + s + ' ' + (cx - s*mark.x) + ' ' + (cy - s*mark.y) + ')');
  }
  function clearProbe() {
    lens.setAttribute('cx', '-800');
    sheetLens.setAttribute('cx', '-1000');
  }
  function paintPointer() {
    pointerFrame = 0;
    if (!pointer) return;
    const {clientX:x, clientY:y} = pointer;
    coordinates.textContent = 'X ' + String(Math.round(x)).padStart(4,'0') + ' Y ' + String(Math.round(y)).padStart(4,'0');
    if (moving) return;
    revealSheet(x,y);
    if (requested) return;
    const matrix = camera.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(x,y).matrixTransform(matrix.inverse());
    lens.setAttribute('cx', p.x);
    lens.setAttribute('cy', p.y);
  }
  function track(event) {
    pointer = event;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(paintPointer);
  }
  window.addEventListener('pointermove',track,{passive:true});
  window.addEventListener('pointerdown',track,{passive:true});
  window.addEventListener('pointerup',e => { if (e.pointerType === 'touch') { pointer = null; clearProbe(); } });
  window.addEventListener('pointercancel',() => { pointer=null; clearProbe(); });
  window.addEventListener('blur',() => { pointer=null; clearProbe(); });
  document.addEventListener('focusin',event => {
    if (!event.target.matches('a:focus-visible')) return;
    const bounds = event.target.getBoundingClientRect();
    revealSheet(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
  });
  document.addEventListener('focusout',() => {
    if (pointer) paintPointer();
    else clearProbe();
  });
  document.documentElement.addEventListener('pointerleave',() => { pointer=null; clearProbe(); });

  function endIntro() {
    body.classList.remove('intro');
  }
  q('#intro-drawing').addEventListener('animationend',event => {
    if (event.target === event.currentTarget && event.animationName === 'draft-fade') endIntro();
  });
  function prepareIntro() {
    // Give each drafting stroke its own path length so the opening actually draws the sheet.
    const copy = q('#arch-guide-strokes').cloneNode(true);
    copy.removeAttribute('id');
    const run = q('#stroke-sequence');
    run.append(copy);
    const paths = [...copy.querySelectorAll('path,line,circle,polyline,rect,ellipse')];
    paths.forEach((shape,i) => {
      shape.removeAttribute('id');
      shape.setAttribute('pathLength','1');
      shape.classList.add('animated-line');
      shape.style.setProperty('--delay', ((i%11)*.065) + 's');
    });
  }
  function playIntro() {
    if (reduced.matches) return;
    endIntro();
    void drawing.getBoundingClientRect();
    body.classList.add('intro');
  }
  function setProgress(t) {
    current = t;
    cameraPose(ease(clamp((t-.11)/.60)));
    letters.style.opacity = 1 - clamp(t/.18);
    const detail = clamp((t-.08)/.53);
    quiet.style.opacity = mix(.045, .48, detail);
    quiet.style.setProperty('--draft-weight', mix(.50, 1.12, detail));
    choices.forEach((el,i) => {
      const opacity = clamp((t - (.67+i*.055))/.12);
      el.style.opacity = opacity;
      leaders[i].style.opacity = opacity;
    });
    back.style.opacity = clamp((t-.86)/.14);
  }
  function controls(open) {
    q('#drawing-caption').textContent = open ? 'Four ways into the collective' : 'The collective, under construction';
    topLink.href = open ? '#drawing' : '#index';
    topLink.setAttribute('aria-label',open ? 'Back to the drawing' : 'Open section index');
    topLink.setAttribute('aria-expanded',String(open));
  }
  function settle(open,focus) {
    moving = false;
    requested = open;
    body.dataset.mode = open ? 'index' : 'drawing';
    body.classList.remove('in-transit');
    nav.hidden = !open; nav.inert = !open;
    back.hidden = !open;
    entry.style.display = open ? 'none' : '';
    setProgress(open ? 1 : 0);
    controls(open);
    layoutSheet();
    if (focus) (open ? nav.querySelector('a') : entry).focus({preventScroll:true});
  }
  function navigate(open) {
    cancelAnimationFrame(animation);
    endIntro(); clearProbe();
    if (reduced.matches || (open ? 1 : 0) === current) { settle(open,true); return; }
    moving = true; requested = open;
    body.classList.add('in-transit');
    nav.hidden = false; nav.inert = true;
    back.hidden = false;
    entry.style.display = 'none';
    const from = current, to = open ? 1 : 0;
    const start = performance.now();
    const duration = Math.abs(to-from) * (open ? 2120 : 1150);
    function tick(now) {
      const t = clamp((now-start)/duration);
      setProgress(mix(from,to,t));
      if (t<1) animation = requestAnimationFrame(tick);
      else settle(open,true);
    }
    tick(start);
  }
  window.addEventListener('hashchange',() => navigate(location.hash === '#index'));
  window.addEventListener('keydown',e => {
    if (e.key === 'Escape' && requested) { e.preventDefault(); location.hash = '#drawing'; }
  });
  reduced.addEventListener('change',() => { cancelAnimationFrame(animation); endIntro(); settle(requested,false); });
  compact.addEventListener('change',() => { setProgress(current); queueLayout(); });
  const dimensions = new ResizeObserver(queueLayout);
  [sheet, q('#plane'), topLink, q('.brand img')].forEach(element => dimensions.observe(element));
  window.addEventListener('pageshow',e => {
    if (e.persisted) { cancelAnimationFrame(animation); settle(location.hash === '#index',false); }
  });
  prepareIntro();
  settle(requested,false);
  body.dataset.ready = '';
  if (!requested) playIntro();
})();
