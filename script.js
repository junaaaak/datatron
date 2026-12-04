'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Repeatable random numbers, so the town looks the same on every visit
function seeded(s) { return () => (s = s * 16807 % 2147483647) / 2147483647; }

/* ================= Story progress ================= */
const LABS = {
  nlp:   { name: 'Guess my doodle', todo: 'The billboards are still blank. Get a drawing recognized to bring them back.', done: 'The billboards are back on.' },
  genai: { name: 'Mix two emoji', todo: 'The cinema sign is still dark. Blend two faces to bring it back.', done: 'The cinema sign is back on.' },
  cv:    { name: 'Show your hand', todo: 'The traffic lights still can\'t see. Sharpen a hand until the computer is sure.', done: 'The traffic lights can see again.' },
  nn:    { name: 'Rewire a brain', todo: 'The power is still out. Train the brain to sort 95% of the dots to bring it back.', done: 'The power is back on.' }
};
const KEYS = Object.keys(LABS);
let finished = new Set();
try { finished = new Set(JSON.parse(localStorage.getItem('datatron') || '[]').filter(k => LABS[k])); } catch (e) { /* storage blocked: start fresh */ }

function save() { try { localStorage.setItem('datatron', JSON.stringify([...finished])); } catch (e) { /* progress just won't be remembered */ } }

function showProgress() {
  const n = finished.size, left = KEYS.filter(k => !finished.has(k));
  KEYS.forEach(k => {
    const on = finished.has(k), lab = $(`[data-lab=${k}]`);
    document.body.classList.toggle('on-' + k, on);
    $$(`[data-cell=${k}]`).forEach(el => el.classList.toggle('on', on));
    lab.classList.toggle('done', on);
    $('.status', lab).textContent = on ? LABS[k].done : LABS[k].todo;
  });
  $('.power-text').textContent = `${n} of 4 labs on`;
  $$('.tron').forEach(t => $$('.cell', t).forEach((c, i) => c.classList.toggle('on', i < n)));
  const next = $('#end-next');
  $('#ending').style.setProperty('--lit', n);
  $('#end-title').textContent = n === 4 ? 'Data is back on, thanks to you.' : n ? 'Data is almost back on.' : 'The sun is up, but the town is still blank.';
  $('#end-text').textContent = n === 4 ? 'The billboards, the cinema, the traffic lights and the power all work again. Datatron says thank you.'
    : `Datatron still needs ${left.length === 1 ? 'one more lab' : left.length + ' more labs'} to switch everything on.`;
  next.hidden = n === 4;
  if (left.length) { next.href = '#lab-' + left[0]; next.textContent = `Go to “${LABS[left[0]].name}”`; }
  setMood($('#end-tron'), n === 4 ? 'wave' : 'happy', n === 4 ? 'THANKS' : `${n} OF 4`);
}

let toastTimer;
function finish(key) {
  if (finished.has(key)) return;
  finished.add(key);
  save();
  showProgress();
  const t = $('#toast');
  t.textContent = finished.size === 4 ? `${LABS[key].done} That's all four labs. The whole town is awake!` : `${LABS[key].done} ${finished.size} of 4 labs done.`;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 4500);
}

/* ================= Datatron ================= */
const MOUTH = {
  happy: 'M512 322Q612 372 712 322', asleep: 'M560 350Q612 366 664 350',
  confused: 'M530 356Q570 330 612 352T694 346', thinking: 'M556 352H668', determined: 'M520 330Q620 378 712 318'
};
const HEAD = `<ellipse class="line" cx="611" cy="246" rx="283" ry="226" fill="url(#shell)"/>
  <g clip-path="url(#clip-head)"><path d="M300 330C420 470 800 480 860 120L960 300L700 520L300 520Z" fill="#b5aef0" opacity=".5"/><path d="M720 462Q868 400 886 250" fill="none" stroke="#2ff3e4" stroke-width="14"/></g>
  <path d="M428 158Q458 108 512 86" stroke="#fff" stroke-width="34" stroke-linecap="round" fill="none"/><circle cx="398" cy="203" r="13" fill="#fff"/>
  <g class="face"><path class="mouth" d="${MOUTH.happy}" fill="none" stroke="#050c46" stroke-width="11" stroke-linecap="round"/>
    <g class="eye eye-l"><circle cx="477" cy="301" r="42" fill="#050c46"/><ellipse cx="464" cy="284" rx="10" ry="8" fill="#dcdffc"/></g>
    <g class="eye eye-r"><circle cx="748" cy="300" r="42" fill="#050c46"/><ellipse cx="733" cy="284" rx="10" ry="8" fill="#dcdffc"/></g>
    <path class="wink" d="M706 306Q748 262 792 300" fill="none" stroke="#050c46" stroke-width="14" stroke-linecap="round"/>
    <path class="brow" d="M430 232Q470 222 516 240M795 232Q755 222 709 240" fill="none" stroke="#050c46" stroke-width="15" stroke-linecap="round"/></g>`;
const arm = (cls, cx, r) => `<g class="arm ${cls}"><ellipse class="line" cx="${cx}" cy="740" rx="108" ry="184" transform="rotate(${r} ${cx} 740)" fill="url(#shell)"/></g>`;
const TRON = `<svg viewBox="90 8 1044 1232" role="img">
  <ellipse cx="612" cy="1215" rx="400" ry="26" fill="#050c46" opacity=".35"/>
  <ellipse class="line" cx="474" cy="1135" rx="117" ry="86" fill="url(#shell)"/><ellipse class="line" cx="765" cy="1135" rx="117" ry="86" fill="url(#shell)"/>
  <path d="M410 1098Q428 1082 452 1077M700 1098Q718 1082 742 1077" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"/>
  <g class="upper">
    <path class="line" d="M425 455C320 490 290 590 300 690C320 880 450 1038 612 1038C774 1038 904 880 924 690C934 590 904 490 799 455Z" fill="url(#shell)"/>
    <g clip-path="url(#clip-body)"><path d="M330 830C460 1010 800 1010 890 560L980 800L700 1080L330 1060Z" fill="#b5aef0" opacity=".5"/><path d="M600 1026C770 1020 890 880 912 700" fill="none" stroke="#2ff3e4" stroke-width="14"/><ellipse cx="612" cy="470" rx="240" ry="36" fill="#a9a4e6" opacity=".6"/></g>
    ${arm('arm-l', 212, -9)}${arm('arm-r', 1012, 9)}
    <rect x="404" y="558" width="416" height="328" rx="58" fill="#f3f4ff" stroke="#050c46" stroke-width="12"/>
    <rect x="420" y="574" width="384" height="296" rx="46" fill="#040a35" stroke="#2f6bff" stroke-width="5"/>
    <path d="M450 638V606H482M742 606H774V638M450 806V838H482M774 806V838H742" fill="none" stroke="#2ff3e4" stroke-width="6"/>
    <text class="say" x="612" y="728"></text>
    <rect x="486" y="766" width="252" height="40" rx="20" fill="none" stroke="#2ff3e4" stroke-width="5"/>
    ${[0, 1, 2, 3].map(i => `<rect class="cell" x="${500 + i * 57}" y="777" width="53" height="18" rx="5"/>`).join('')}
    ${HEAD}
  </g></svg>`;
const FEEL = { asleep: 'fast asleep', happy: 'smiling', confused: 'looking confused', thinking: 'thinking hard', determined: 'looking determined', wink: 'winking', wave: 'waving' };

function setMood(el, mood, say) {
  el.dataset.mood = mood;
  $('.mouth', el).setAttribute('d', MOUTH[mood] || MOUTH.happy);
  const t = $('.say', el);
  t.textContent = say;
  t.setAttribute('font-size', Math.min(86, 560 / say.length));
  $('svg', el).setAttribute('aria-label', `Datatron, ${FEEL[mood]}. Its screen says ${say}`);
}
$$('.tron').forEach(el => { el.innerHTML = TRON; setMood(el, el.dataset.tron, el.dataset.say); });
$$('[data-head]').forEach(el => { el.innerHTML = `<svg class="tron-head" viewBox="315 5 592 482" aria-hidden="true">${HEAD.replace('class="line"', 'stroke="#050c46" stroke-width="19"')}</svg>`; });

// Datatron looks at whatever you are pointing at
let gaze = null;
addEventListener('pointermove', e => {
  if (calm || gaze) return;
  gaze = requestAnimationFrame(() => {
    gaze = null;
    $$('.tron').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || el.dataset.mood === 'asleep') return;
      el.style.setProperty('--gx', clamp((e.clientX - r.left - r.width / 2) / 400, -1, 1).toFixed(2));
      el.style.setProperty('--gy', clamp((e.clientY - r.top - r.height / 4) / 300, -1, 1).toFixed(2));
    });
  });
}, { passive: true });

/* ================= The town ================= */
function town() {
  const rnd = seeded(77), G = 620;
  // Rolling hills, then the far skyline
  let s = '<path class="hill-1" d="M-10 300Q180 170 420 270T860 220T1250 250T1610 170V670H-10Z"/><path class="hill-2" d="M-10 400Q240 270 520 360T1040 330T1610 310V670H-10Z"/>';
  for (let x = -20; x < 1620; x += 74) s += `<rect class="far" x="${x}" y="${G - 170 - rnd() * 210}" width="78" height="420"/>`;
  // x, width, height, colour, roof
  [[30, 160, 240, 0, 'flat'], [204, 120, 276, 1, 'flat'], [338, 150, 200, 2, 'gable'], [530, 190, 170, 3, ''], [790, 190, 220, 1, ''], [994, 120, 320, 0, 'flat'],
   [1128, 160, 210, 3, 'gable'], [1302, 124, 340, 2, 'mast'], [1440, 170, 230, 1, 'flat']].forEach(([x, w, h, c, roof]) => {
    const y = G - h;
    if (roof === 'gable') s += `<path class="b${c}" d="M${x - 8} ${y + 1}L${x + w / 2} ${y - 60}L${x + w + 8} ${y + 1}Z"/>`;
    if (roof === 'mast') s += `<path class="post" d="M${x + w / 2} ${y}V${y - 46}"/><circle class="trim" cx="${x + w / 2}" cy="${y - 48}" r="8"/>`;
    s += `<rect class="b${c}" x="${x}" y="${y}" width="${w}" height="${h}"/><rect x="${x + w - 18}" y="${y}" width="18" height="${h}" fill="#050c46" opacity=".16"/>`;
    if (roof === 'flat') s += `<rect class="trim" x="${x - 5}" y="${y - 8}" width="${w + 10}" height="12" rx="3"/>`;
    const cols = Math.floor((w - 30) / 32), pad = (w - cols * 32 + 12) / 2, top = x === 790 ? 92 : 28;
    for (let r = 0; top + r * 42 < h - 50; r++) for (let k = 0; k < cols; k++)
      s += `<rect class="win ${rnd() < .78 ? 'w' : ''}" x="${x + pad + k * 32}" y="${y + top + r * 42}" width="20" height="26" rx="3"/>`;
  });
  // Billboard (doodle lab)
  s += `<path class="post" d="M570 452V420M680 452V420"/><rect class="trim" x="522" y="286" width="206" height="138" rx="10"/><rect class="blank board" x="532" y="296" width="186" height="118" rx="5"/>
    <g class="live live-nlp" fill="none" stroke="#050c46" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M592 340L588 308L612 324Q626 320 640 324L664 308L660 340Q666 396 626 396T592 340Z"/><path d="M612 350V354M640 350V354M620 368Q626 374 632 368M580 362L560 356M580 372L560 376M672 362L692 356M672 372L692 376"/></g>`;
  // Cinema (emoji lab)
  s += `<rect class="trim" x="778" y="414" width="214" height="60" rx="8"/><rect class="blank marquee" x="786" y="422" width="198" height="44" rx="4"/>
    <text class="live live-genai" x="885" y="456" text-anchor="middle" font-size="32" font-weight="800" font-family="Grandstander, sans-serif" fill="#fff">CINEMA</text>
    <circle class="trim" cx="885" cy="346" r="56"/><circle class="blank" cx="885" cy="346" r="46"/>
    <g class="live live-genai"><circle cx="885" cy="346" r="46" fill="#ffd35c"/><circle cx="869" cy="336" r="6" fill="#050c46"/><circle cx="901" cy="336" r="6" fill="#050c46"/><path d="M862 354Q885 388 908 354Z" fill="#050c46"/></g>`;
  // Traffic light (vision lab)
  s += `<path class="post" d="M755 622V560"/><rect x="733" y="470" width="44" height="96" rx="12" fill="#050c46" stroke="#8f91d6" stroke-width="4"/>
    ${[490, 518, 546].map(y => `<circle class="blank" cx="755" cy="${y}" r="10"/>`).join('')}<circle class="live live-cv" cx="755" cy="546" r="11" fill="#3dff9a"/>`;
  return `<svg viewBox="0 0 1600 670" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}<rect class="street" x="-10" y="${G}" width="1620" height="60"/></svg>`;
}
$$('[data-town]').forEach(el => { el.innerHTML = town(); });
{
  const rnd = seeded(5);
  $('.drift').innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="left:${(rnd() * 92).toFixed(1)}%;animation-delay:${(-i * .57).toFixed(2)}s"></i>`).join('');
}

/* ================= The sky ================= */
{
  // The moon's edge is breaking up into squares, like everything else made of data
  const rnd = seeded(19), C = 14, n = 20;
  let px = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n + 8; x++) {
    const cx = x - n / 2 + .5, cy = y - n / 2 + .5, inside = Math.hypot(cx, cy) < n / 2;
    const loose = (x - y * .35 - 8) / 12; // 0 = solid, 1 = gone
    if (inside ? rnd() < loose * .95 : !(x > n / 2 && Math.hypot(cx, cy) < n / 2 + 6 && rnd() < .12)) continue;
    const crater = Math.hypot(cx + 4, cy + 3) < 2.3 || Math.hypot(cx + 1, cy - 5) < 1.7 || Math.hypot(cx + 6, cy - 3) < 1.2;
    const size = inside ? C + .5 : C * .6;
    px += `<rect x="${x * C}" y="${y * C}" width="${size}" height="${size}" fill="${crater ? '#c3bff2' : '#f0efff'}"/>`;
  }
  $('.moon').innerHTML = `<svg viewBox="0 0 ${(n + 8) * C} ${n * C}" shape-rendering="crispEdges">${px}</svg>`;

  // Night clouds hanging over chapter three: three layers, each longer and lighter
  const bank = (fill, depth, seed) => {
    const r = seeded(seed);
    let d = `<rect x="-10" y="-1" width="1620" height="${depth}" fill="${fill}"/>`;
    for (let x = -20; x < 1640; x += 62 + r() * 50) d += `<ellipse cx="${x.toFixed(0)}" cy="${depth}" rx="${(66 + r() * 60).toFixed(0)}" ry="${(18 + r() * 38).toFixed(0)}" fill="${fill}"/>`;
    return d;
  };
  $('.nightfall').innerHTML = `<svg viewBox="0 0 1600 240" preserveAspectRatio="xMidYMin slice">${bank('#d9718a', 138, 31)}${bank('#b2527e', 82, 47)}${bank('#84356f', 30, 63)}</svg>`;

  // Daylight clouds: left %, top %, width, seconds to drift
  const puff = '<svg viewBox="0 0 240 92"><path d="M30 90a28 28 0 0 1-2-56 42 42 0 0 1 74-16 50 50 0 0 1 84 22 26 26 0 0 1 24 50Z" fill="#fff"/><path d="M30 90a28 28 0 0 1-26-20Q60 82 118 72T236 66a26 26 0 0 1-26 24Z" fill="#d3ecfb"/></svg>';
  $('.clouds').innerHTML = [[58, 9, 230, 38], [80, 23, 170, 52], [90, 38, 120, 44], [3, 46, 150, 60]].map(([x, y, w, t]) => `<i style="left:${x}%;top:${y}%;width:${w}px;animation-duration:${t}s">${puff}</i>`).join('');

  // Stars are loose data points. Near the cursor they join up, and every finished lab lets them reach further.
  const cv = $('#stars'), c = cv.getContext('2d'), core = $('#core');
  const TINT = ['255,255,255', '47,243,228', '255,211,92'];
  let W = 0, H = 0, stars = [], mouse = null, queued = false;
  const paint = () => {
    queued = false;
    c.clearRect(0, 0, W, H);
    const dawn = core.getBoundingClientRect().top;
    if (dawn < 0) return;
    const reach = 80 + finished.size * 12, span = H + 40;
    const seen = stars.map(s => {
      const y = ((s.y - scrollY * s.depth) % span + span) % span - 20;
      return { x: s.x, y, r: s.r, tint: s.tint, a: s.a * clamp((dawn - y) / 700, 0, 1), near: mouse ? clamp(1 - Math.hypot(s.x - mouse[0], y - mouse[1]) / 210, 0, 1) : 0 };
    }).filter(s => s.a > .01);
    c.lineWidth = 1.2;
    seen.forEach((p, i) => {
      if (p.near) for (let j = i + 1; j < seen.length; j++) {
        const q = seen[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (!q.near || d > reach) continue;
        c.strokeStyle = `rgba(47,243,228,${(Math.min(p.near, q.near) * .75 * Math.min(1, p.a * 2)).toFixed(3)})`;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
      }
      c.fillStyle = `rgba(${TINT[p.tint]},${Math.min(1, p.a * (1 + p.near)).toFixed(3)})`;
      const r = p.r * (1 + p.near * .6);
      c.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2), r = seeded(404), w = cv.clientWidth, h = cv.clientHeight;
    if (w === W && h === H) return;
    W = w; H = h;
    cv.width = W * d; cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: Math.round(clamp(W * H / 8500, 36, 220)) }, () => {
      const big = r() < .14;
      return { x: r() * W, y: r() * (H + 40), r: big ? 1.9 : .6 + r() * .7, a: (big ? .8 : .25 + r() * .4) * (W < 720 ? .55 : 1), depth: calm ? 1 : big ? .4 : .2, tint: r() < .8 ? 0 : r() < .6 ? 1 : 2 };
    });
    ask();
  };
  addEventListener('resize', size);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse = [e.clientX, e.clientY]; ask(); } }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; ask(); });
  size();
}

/* ================= Hero: waking up ================= */
{
  const btn = $('#wake'), bot = $('#hero .tron');
  let awake = false;
  const wake = () => {
    if (awake) return;
    awake = true;
    setMood(bot, 'happy', 'REBOOT.');
    btn.textContent = 'Start chapter one';
  };
  btn.addEventListener('click', () => { if (awake) $('#story').scrollIntoView(); else wake(); });
  addEventListener('scroll', () => { if (scrollY > 120) wake(); }, { passive: true });
}

/* ================= Chapter tracking ================= */
const chapterWatch = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('.hud nav a').forEach(a => { if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}), { rootMargin: '-45% 0px -54% 0px' });
$$('.chapter').forEach(c => chapterWatch.observe(c));

const beatWatch = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) setMood($('#story-tron'), e.target.dataset.mood, e.target.dataset.say);
}), { rootMargin: '-55% 0px -44% 0px' });
$$('.beat').forEach(b => beatWatch.observe(b));

/* ================= Chapter one: yesterday / this morning ================= */
$$('.switch button').forEach(b => b.addEventListener('click', () => {
  const today = b.dataset.day === 'today';
  $('#screens').dataset.day = b.dataset.day;
  $$('.switch button').forEach(x => x.setAttribute('aria-pressed', x === b));
  setMood($('#story-tron'), today ? 'confused' : 'happy', today ? '???' : 'AHH!');
}));

/* ================= Chapter one: the guessing game =================
   Looks for other times you tapped the same last few notes, and guesses whatever came next. */
{
  const NAMES = ['drum', 'piano', 'trumpet'], COLORS = ['var(--coral)', 'var(--cyan)', 'var(--sun)'];
  let taps = [], hits = [];
  const predict = () => {
    if (taps.length < 3) return null;
    for (let k = 3; k >= 0; k--) {
      const tail = taps.slice(taps.length - k).join(), votes = [0, 0, 0];
      for (let i = k; i < taps.length; i++) if (taps.slice(i - k, i).join() === tail) votes[taps[i]] += 1 + i / 1000;
      const best = Math.max(...votes);
      if (best > 0) return votes.indexOf(best);
    }
    return null;
  };
  const draw = line => {
    const from = Math.max(0, taps.length - 40);
    $('#guess-line').textContent = line;
    $('#memory').innerHTML = taps.slice(from).map((t, i) => `<i class="${hits[from + i] ? 'hit' : ''}" style="background:${COLORS[t]}"></i>`).join('');
    $('#forget').hidden = !taps.length;
  };
  $$('.pads button').forEach(b => b.addEventListener('click', () => {
    const t = +b.dataset.note, g = predict();
    taps.push(t);
    hits.push(g === t);
    if (g === null) {
      draw(taps.length < 3 ? `Datatron remembers ${taps.length} ${taps.length === 1 ? 'tap' : 'taps'}. It needs a few more before it can guess.` : 'That\'s enough to start. Datatron has made a secret guess. Tap again!');
      return;
    }
    const tries = taps.length - 3, right = hits.filter(Boolean).length;
    setMood($('#story-tron'), g === t ? 'happy' : 'thinking', g === t ? 'YES!' : 'HMM..');
    draw(`It guessed ${NAMES[g]}. ${g === t ? 'Right!' : 'Not this time.'} ${right} of ${tries} correct so far${tries >= 6 ? `; pure luck would get about ${Math.round(tries / 3)}` : ''}.`);
  }));
  $('#forget').addEventListener('click', () => {
    taps = [];
    hits = [];
    setMood($('#story-tron'), 'confused', '???');
    draw('All gone. With no old data, Datatron can\'t guess anything.');
    $('.pads button').focus({ preventScroll: true });
  });
}

/* ================= Shared lab helpers ================= */
function bars(el, rows) {
  el.innerHTML = rows.map(([n, v]) => `<div class="bar">${n}<i style="--v:${Math.round(v * 100)}%"></i><span>${Math.round(v * 100)}%</span></div>`).join('');
}
function softmax(a, k) {
  const m = Math.max(...a), e = a.map(v => Math.exp((v - m) * k)), t = e.reduce((x, y) => x + y, 0);
  return e.map(v => v / t);
}
// Only touch the text when it changes, so screen readers aren't flooded
function say(el, t) { if (el.textContent !== t) el.textContent = t; }
// Keeps a canvas sharp at any size, and redraws it when the layout changes
function fit(canvas, draw) {
  const ro = new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth;
    if (!w) return;
    canvas.width = canvas.height = w * d;
    const c = canvas.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0);
    draw(c, w);
  });
  ro.observe(canvas);
}
// Opening the full version of a lab also counts as trying it
$$('.lab').forEach(l => $('a.btn', l).addEventListener('click', () => finish(l.dataset.lab)));

/* ================= Lab 1: doodles =================
   Compares the drawing, as a cloud of dots, with every example it has been shown
   (the "$P" point-cloud method). Teaching it simply adds another example. */
{
  const N = 32, ring = (cx, cy, rx, ry, n = 28) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos(i / n * 6.283), cy + ry * Math.sin(i / n * 6.283)]);
  const star = (inner, turn) => [Array.from({ length: 11 }, (_, i) => { const r = i % 2 ? inner : 50, a = i * Math.PI / 5 - Math.PI / 2 + turn; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; })];
  const penta = [0, 2, 4, 1, 3, 0].map(i => [50 + 50 * Math.sin(i * 1.2566), 50 - 50 * Math.cos(i * 1.2566)]);
  const heart = k => [Array.from({ length: 41 }, (_, i) => { const t = i / 40 * 6.283; return [50 + 3 * 16 * Math.sin(t) ** 3, 50 - k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; })];
  const box = (w, h) => [[[0, 0], [w, 0], [w, h], [0, h], [0, 0]]];
  const EX = {
    circle: [[ring(50, 50, 50, 50)], [ring(50, 50, 50, 40)], [ring(50, 50, 40, 50)]],
    square: [box(100, 100), box(100, 76), box(80, 100)],
    triangle: [[[[50, 0], [100, 88], [0, 88], [50, 0]]], [[[50, 0], [90, 110], [10, 110], [50, 0]]], [[[50, 0], [100, 60], [0, 60], [50, 0]]]],
    star: [star(22, 0), star(28, .1), [penta]],
    heart: [heart(3), heart(2.5), [[[50, 100], [0, 35], [12, 5], [35, 3], [50, 25], [65, 3], [88, 5], [100, 35], [50, 100]]]],
    house: [
      [[[0, 45], [50, 0], [100, 45]], [[10, 45], [10, 100], [90, 100], [90, 45], [10, 45]]],
      [[[10, 100], [10, 45], [50, 0], [90, 45], [90, 100], [10, 100]]],
      [[[0, 45], [50, 0], [100, 45], [0, 45]], [[10, 45], [10, 100], [90, 100], [90, 45]], [[40, 100], [40, 68], [60, 68], [60, 100]]]
    ],
    fish: [
      [[...ring(40, 30, 40, 26)], [[78, 30], [108, 8], [108, 52], [78, 30]]],
      [[...ring(68, 30, 40, 26)], [[30, 30], [0, 8], [0, 52], [30, 30]]],
      [[[110, 5], [75, 32], [40, 54], [10, 42], [0, 30], [10, 18], [40, 5], [75, 28], [110, 55], [110, 5]]],
      [[[0, 5], [35, 32], [70, 54], [100, 42], [110, 30], [100, 18], [70, 5], [35, 28], [0, 55], [0, 5]]]
    ],
    lightning: [[[[50, 0], [15, 60], [45, 60], [30, 115], [85, 42], [52, 42], [75, 0], [50, 0]]], [[[60, 0], [20, 55], [55, 50], [25, 110]]], [[[20, 0], [60, 40], [25, 60], [70, 110]]]]
  };
  const NAMES = Object.keys(EX);
  const a = n => n === 'lightning' ? 'a lightning bolt' : 'a ' + n;

  // Turn strokes into 32 evenly spaced dots, centred and scaled to the same size
  function cloud(strokes) {
    let len = 0;
    strokes.forEach(s => { for (let i = 1; i < s.length; i++) len += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); });
    const step = len / (N - 1), out = [strokes[0][0]];
    let acc = 0;
    strokes.forEach(s => {
      for (let i = 1; i < s.length; i++) {
        let p = s[i - 1], d = Math.hypot(s[i][0] - p[0], s[i][1] - p[1]);
        while (acc + d >= step && d > 0 && out.length < N) {
          const t = (step - acc) / d;
          p = [p[0] + (s[i][0] - p[0]) * t, p[1] + (s[i][1] - p[1]) * t];
          out.push(p);
          d = Math.hypot(s[i][0] - p[0], s[i][1] - p[1]);
          acc = 0;
        }
        acc += d;
      }
    });
    const last = strokes[strokes.length - 1];
    while (out.length < N) out.push(last[last.length - 1]);
    const xs = out.map(p => p[0]), ys = out.map(p => p[1]);
    const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
    const mx = xs.reduce((p, q) => p + q) / N, my = ys.reduce((p, q) => p + q) / N;
    return out.map(p => [(p[0] - mx) / size, (p[1] - my) / size]);
  }
  function oneWay(p, q, start) {
    const used = new Array(N).fill(false);
    let sum = 0;
    for (let n = 0; n < N; n++) {
      const u = p[(start + n) % N];
      let best = Infinity, at = 0;
      for (let j = 0; j < N; j++) {
        if (used[j]) continue;
        const d = Math.hypot(u[0] - q[j][0], u[1] - q[j][1]);
        if (d < best) { best = d; at = j; }
      }
      used[at] = true;
      sum += (1 - n / N) * best;
    }
    return sum;
  }
  const distance = (p, q) => { let m = Infinity; for (let s = 0; s < N; s += 5) m = Math.min(m, oneWay(p, q, s), oneWay(q, p, s)); return m; };

  const memory = [];
  NAMES.forEach(n => EX[n].forEach(s => memory.push({ n, c: cloud(s) })));
  const built = memory.length, pad = $('#pad');
  let strokes = [], live = null, ctx, W = 1, demo = 0, turn = 4;

  const draw = () => {
    $('#pad-hint').hidden = strokes.length > 0;
    if (!ctx) return;
    ctx.clearRect(0, 0, W, W);
    ctx.lineWidth = Math.max(6, W / 48);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#050c46';
    strokes.forEach(s => { ctx.beginPath(); s.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0] * W, p[1] * W)); ctx.stroke(); });
  };
  const seen = () => { const x = memory.length - built; $('#seen').textContent = `This little version has seen ${memory.length} drawings${x ? `, ${x} of them yours` : ''}. Quick, Draw! has seen millions.`; };
  const reset = () => {
    clearInterval(demo);
    strokes = [];
    live = null;
    $('#teach').hidden = true;
    say($('#doodle-verdict'), 'Waiting for a drawing');
    bars($('#doodle-bars'), NAMES.slice(0, 3).map(n => [n, 0]));
    draw();
  };
  function guess() {
    const pts = strokes.flat(), span = Math.max(...[0, 1].map(k => Math.max(...pts.map(p => p[k])) - Math.min(...pts.map(p => p[k]))));
    if (span < .12) { say($('#doodle-verdict'), 'A bit bigger, please'); return; }
    const c = cloud(strokes), score = NAMES.map(n => -Math.min(...memory.filter(m => m.n === n).map(m => distance(c, m.c))));
    const p = softmax(score, 2.6), order = NAMES.map((n, i) => [n, p[i]]).sort((x, y) => y[1] - x[1]);
    const sure = order[0][1] > .5 && Math.max(...score) > -2.2;
    say($('#doodle-verdict'), sure ? `I see ${a(order[0][0])}!` : `Hmm… maybe ${a(order[0][0])}?`);
    bars($('#doodle-bars'), order.slice(0, 3));
    $('#teach').hidden = false;
    if (sure) finish('nlp');
  }
  const at = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  pad.addEventListener('pointerdown', e => {
    if (demo) { reset(); demo = 0; }
    pad.setPointerCapture(e.pointerId);
    live = [at(e)];
    strokes.push(live);
    draw();
  });
  pad.addEventListener('pointermove', e => { if (live) { live.push(at(e)); draw(); } });
  const lift = () => { if (live) { live = null; guess(); } };
  pad.addEventListener('pointerup', lift);
  pad.addEventListener('pointercancel', lift);
  $('#pad-clear').addEventListener('click', reset);
  $('#pad-demo').addEventListener('click', () => {
    reset();
    const wob = () => (Math.random() - .5) * .012;
    // Walk along a stored shape with a slightly wobbly hand
    const all = EX[NAMES[turn++ % NAMES.length]][0].map(s => s
      .flatMap((p, i) => i ? [1, 2, 3, 4].map(k => [s[i - 1][0] + (p[0] - s[i - 1][0]) * k / 4, s[i - 1][1] + (p[1] - s[i - 1][1]) * k / 4]) : [p])
      .map(p => [.2 + p[0] * .0058 + wob(), .2 + p[1] * .0058 + wob()]));
    if (calm) { strokes = all; draw(); guess(); return; }
    let si = 0, pi = 0;
    strokes = [[]];
    demo = setInterval(() => {
      for (let q = 0; q < 2; q++) {
        strokes[si].push(all[si][pi++]);
        if (pi < all[si].length) continue;
        pi = 0;
        si++;
        if (si >= all.length) { clearInterval(demo); draw(); guess(); return; }
        strokes.push([]);
      }
      draw();
    }, 24);
  });
  $('#teach-chips').innerHTML = NAMES.map(n => `<button type="button">${n}</button>`).join('');
  $$('#teach-chips button').forEach(b => b.addEventListener('click', () => {
    if (!strokes.length) return;
    memory.push({ n: b.textContent, c: cloud(strokes) });
    seen();
    guess();
    say($('#doodle-verdict'), `Got it, ${a(b.textContent)}. I'll remember that.`);
    $('#teach').hidden = true;
  }));
  fit(pad, (c, w) => { ctx = c; W = w; draw(); });
  reset();
  seen();
}

/* ================= Lab 2: blending faces =================
   Each face is nothing but a list of numbers. The blend is a new list, part-way between two. */
{
  const F = [
    { n: 'Sunny',  r: 255, g: 208, b: 70,  w: 78, h: 78, eye: 10, open: 1,   brow: 0,   smile: 1,   gap: .5, blush: .1, ears: 0 },
    { n: 'Grumpy', r: 240, g: 80,  b: 76,  w: 86, h: 70, eye: 10, open: .75, brow: 1,   smile: -.8, gap: 0,  blush: 0,  ears: 0 },
    { n: 'Sleepy', r: 112, g: 160, b: 250, w: 90, h: 64, eye: 13, open: .12, brow: -.5, smile: .25, gap: 0,  blush: .5, ears: 0 },
    { n: 'Wowza',  r: 255, g: 150, b: 200, w: 66, h: 86, eye: 15, open: 1.2, brow: -.8, smile: .1,  gap: 1,  blush: .9, ears: 0 },
    { n: 'Kitty',  r: 255, g: 160, b: 84,  w: 84, h: 68, eye: 12, open: 1.3, brow: 0,   smile: .5,  gap: 0,  blush: .3, ears: 1 },
    { n: 'Zorp',   r: 120, g: 222, b: 120, w: 62, h: 88, eye: 24, open: 1.2, brow: 0,   smile: .35, gap: 0,  blush: 0,  ears: 0 }
  ];
  const art = f => {
    const x = 30, by = -22 - f.eye * f.open, D = '#050c46', my = 30 - f.smile * 6, q = f.smile * 34, skin = `rgb(${f.r | 0},${f.g | 0},${f.b | 0})`;
    const ear = s => `<path d="M${s * f.w * .9} ${-f.h * .25}L${s * f.w * .82} ${-f.h * .6 - f.ears * 46}L${s * f.w * .25} ${-f.h * .85}Z" fill="${skin}" stroke="${D}" stroke-width="5" stroke-linejoin="round"/>`;
    const eye = s => `<ellipse cx="${s * x}" cy="-10" rx="${f.eye}" ry="${Math.max(2.5, f.eye * f.open)}" fill="${D}"/><circle cx="${s * x - f.eye * .3}" cy="${-10 - f.eye * f.open * .4}" r="${f.eye * .24 * Math.min(1, f.open)}" fill="#fff"/>`;
    const brow = s => `<path d="M${s * (x - 14)} ${by + f.brow * 9}L${s * (x + 15)} ${by - f.brow * 9}" stroke="${D}" stroke-width="5" stroke-linecap="round" opacity="${Math.min(1, Math.abs(f.brow) * 1.6)}"/>`;
    return `<svg viewBox="-100 -110 200 210" aria-hidden="true">${f.ears > .05 ? ear(1) + ear(-1) : ''}<ellipse rx="${f.w}" ry="${f.h}" fill="${skin}" stroke="${D}" stroke-width="5"/>
      ${[1, -1].map(s => `<ellipse cx="${s * f.w * .64}" cy="16" rx="12" ry="8" fill="#ff4f7b" opacity="${f.blush * .6}"/>${eye(s)}${brow(s)}`).join('')}
      <path d="M-24 ${my}Q0 ${my + q} 24 ${my}Q0 ${my + q + f.gap * 44} -24 ${my}Z" fill="${D}" stroke="${D}" stroke-width="5" stroke-linejoin="round"/></svg>`;
  };
  const ROWS = [['Redness', 'r', 60, 255], ['Width', 'w', 55, 95], ['Height', 'h', 55, 95], ['Eye size', 'eye', 8, 26], ['Smile', 'smile', -1, 1], ['Eyebrows', 'brow', -1, 1], ['Ears', 'ears', 0, 1]];
  const pick = { a: 1, b: 4 }, slider = $('#mix');
  const draw = () => {
    const t = slider.value / 100, A = F[pick.a], B = F[pick.b], m = {};
    Object.keys(A).forEach(k => { if (k !== 'n') m[k] = A[k] + (B[k] - A[k]) * t; });
    $('#mix-face').innerHTML = art(m);
    const pure = pick.a === pick.b || t < .08 ? A : t > .92 ? B : null;
    say($('#mix-name'), pure ? pure.n : `Brand new: ${A.n.slice(0, 3)}${B.n.slice(-3).toLowerCase()}`);
    $('#dna').innerHTML = ROWS.map(([n, k, lo, hi]) => { const v = (m[k] - lo) / (hi - lo) * 100; return `<div>${n}<i style="--v:${v.toFixed(1)}%"></i><span>${Math.round(v)}</span></div>`; }).join('');
    ['a', 'b'].forEach(s => $$(`#faces-${s} button`).forEach((b, i) => b.setAttribute('aria-pressed', i === pick[s])));
    if (!pure && t > .25 && t < .75) finish('genai');
  };
  ['a', 'b'].forEach(s => {
    $('#faces-' + s).innerHTML = F.map(f => `<button type="button" aria-label="${f.n}" title="${f.n}">${art(f)}</button>`).join('');
    $$(`#faces-${s} button`).forEach((b, i) => b.addEventListener('click', () => { pick[s] = i; draw(); }));
  });
  slider.value = 0;
  slider.addEventListener('input', draw);
  draw();
}

/* ================= Lab 3: pixels =================
   Draws a hand, shrinks it to a small noisy grid, then measures how well that grid
   matches each hand shape it knows. Few pixels really do make it unsure. */
{
  const HANDS = ['Open hand', 'Fist', 'Peace sign', 'Thumbs up'], S = 240, STILL = { a: 0, x: 0, y: 0 };
  const big = document.createElement('canvas');
  big.width = big.height = S;
  const bc = big.getContext('2d', { willReadFrequently: true });
  let hand = 2, n = 5, pose = STILL, noise = [], cells = [], ctx, W = 1;

  function paint(k, p) {
    bc.setTransform(1, 0, 0, 1, 0, 0);
    bc.fillStyle = '#000';
    bc.fillRect(0, 0, S, S);
    bc.translate(120 + p.x, 120 + p.y);
    bc.rotate(p.a);
    bc.translate(-120, -120);
    bc.lineCap = bc.lineJoin = 'round';
    const skin = '#d8d8d8', fold = '#8c8c8c';
    const line = (w, c, x1, y1, x2, y2) => { bc.strokeStyle = c; bc.lineWidth = w; bc.beginPath(); bc.moveTo(x1, y1); bc.lineTo(x2, y2); bc.stroke(); };
    const palm = (x, y, w, h) => { bc.fillStyle = skin; bc.beginPath(); bc.roundRect(x, y, w, h, 26); bc.fill(); };
    if (k === 3) {
      palm(76, 104, 92, 92);
      line(52, skin, 100, 160, 10, 170);
      line(28, skin, 104, 118, 112, 38);
      [126, 147, 168].forEach(y => line(4, fold, 122, y, 164, y));
      return;
    }
    palm(78, 112, 88, 84);
    line(56, skin, 122, 180, 122, 250);
    // Knuckle x, y, then fingertip x, y
    [[90, 130, 70, 58], [110, 125, 104, 34], [132, 125, 138, 36], [152, 130, 172, 62]].forEach(([x, y, tx, ty], i) => {
      if (k === 0) line(21, skin, x, y, tx, ty);
      else if (k === 2 && (i === 1 || i === 2)) line(21, skin, x, y, tx + (i === 1 ? -16 : 16), ty);
      else line(23, skin, x, 122, x, 112);
    });
    if (k === 0) line(23, skin, 92, 168, 38, 118);
    else { line(21, fold, 88, 160, 132, 154); [100, 121, 142].forEach(x => line(3, fold, x, 108, x, 134)); }
  }
  // Average the brightness inside each square of an n by n grid
  function grid(k, p) {
    paint(k, p);
    const d = bc.getImageData(0, 0, S, S).data, sum = new Float32Array(n * n), cnt = new Float32Array(n * n);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * n / S | 0) * n + (x * n / S | 0);
      sum[i] += d[(y * S + x) * 4] / 255;
      cnt[i]++;
    }
    return Array.from(sum, (v, i) => v / cnt[i]);
  }
  const match = (p, q) => {
    const mp = p.reduce((x, y) => x + y) / p.length, mq = q.reduce((x, y) => x + y) / q.length;
    let pq = 0, pp = 0, qq = 0;
    p.forEach((v, i) => { const u = v - mp, w = q[i] - mq; pq += u * w; pp += u * u; qq += w * w; });
    return pq / Math.sqrt(pp * qq + 1e-9);
  };
  const shake = () => {
    pose = { a: (Math.random() - .5) * .16, x: (Math.random() - .5) * 14, y: (Math.random() - .5) * 10 };
    noise = Array.from({ length: 1600 }, () => (Math.random() - .5) * .34);
  };
  const draw = () => {
    if (!ctx) return;
    const s = W / n, gap = n > 24 ? -.6 : 1;
    ctx.clearRect(0, 0, W, W);
    ctx.font = `${Math.min(18, s * .4)}px 'Atkinson Hyperlegible', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    cells.forEach((v, i) => {
      const x = i % n, y = i / n | 0;
      ctx.fillStyle = `rgb(${13 + v * 34 | 0},${20 + v * 223 | 0},${80 + v * 148 | 0})`;
      ctx.fillRect(x * s, y * s, s - gap, s - gap);
      if (s < 30) return;
      ctx.fillStyle = v > .45 ? '#050c46' : '#c9cbf2';
      ctx.fillText(Math.round(v * 99), (x + .5) * s, (y + .5) * s);
    });
  };
  function look(byUser) {
    cells = grid(hand, pose).map((v, i) => clamp(v + noise[i], 0, 1));
    const p = softmax(HANDS.map((_, k) => match(cells, grid(k, STILL))), 4 + n * .9);
    const best = p.indexOf(Math.max(...p)), sure = p[best] > .8;
    say($('#eye-verdict'), sure ? `${HANDS[best]}. I'm sure!` : p[best] > .5 ? `Maybe ${HANDS[best].toLowerCase()}?` : 'I can\'t tell yet');
    bars($('#eye-bars'), HANDS.map((h, i) => [h, p[i]]));
    $('#eye-note').textContent = `The computer gets ${n} × ${n} = ${n * n} numbers: one for how bright each square is.`;
    $$('#hands button').forEach((b, i) => b.setAttribute('aria-pressed', i === hand));
    draw();
    if (byUser && sure && best === hand) finish('cv');
  }
  $('#hands').innerHTML = HANDS.map(h => `<button type="button" class="key">${h}</button>`).join('');
  $$('#hands button').forEach((b, i) => b.addEventListener('click', () => { hand = i; shake(); look(true); }));
  $('#pixels').value = n;
  $('#pixels').addEventListener('input', e => { n = +e.target.value; look(true); });
  fit($('#eye'), (c, w) => { ctx = c; W = w; draw(); });
  shake();
  look(false);
}

/* ================= Lab 4: a real, tiny neural network =================
   2 inputs, one row of neurons, 1 output. Learns by nudging every wire to shrink its mistakes. */
{
  const wave = x => .45 * Math.sin(x * 4);
  // name, which side a dot belongs to, whether to keep a dot (leaves a clear gap between the sides)
  const PATTERNS = [
    ['a ring', (x, y) => Math.hypot(x, y) < .5, (x, y) => Math.abs(Math.hypot(x, y) - .5) > .09],
    ['four corners', (x, y) => x * y > 0, (x, y) => Math.min(Math.abs(x), Math.abs(y)) > .08],
    ['a wave', (x, y) => y > wave(x), (x, y) => Math.abs(y - wave(x)) > .1]
  ];
  const hid = new Float64Array(8);
  let which = 0, H = 2, w, m1, m2, step, data, running = false, ctx, W = 1, acc = 0;
  // Each neuron owns 4 numbers: two wires in, a bias, one wire out. The output has one bias.
  const size = () => H * 4 + 1;
  function brain() {
    w = Float64Array.from({ length: size() }, () => (Math.random() - .5) * 2);
    m1 = new Float64Array(size());
    m2 = new Float64Array(size());
    step = 0;
  }
  function dots() {
    const [, side, keep] = PATTERNS[which];
    data = [];
    while (data.length < 140) { const x = Math.random() * 1.9 - .95, y = Math.random() * 1.9 - .95; if (keep(x, y)) data.push([x, y, +side(x, y)]); }
  }
  function think(x, y) {
    let o = w[H * 4];
    for (let i = 0; i < H; i++) { hid[i] = Math.tanh(3 * (w[i * 4] * x + w[i * 4 + 1] * y) + w[i * 4 + 2]); o += hid[i] * w[i * 4 + 3]; }
    return 1 / (1 + Math.exp(-o));
  }
  function learn() {
    const g = new Float64Array(size());
    data.forEach(([x, y, t]) => {
      const e = think(x, y) - t;
      g[H * 4] += e;
      for (let i = 0; i < H; i++) {
        const b = e * w[i * 4 + 3] * (1 - hid[i] ** 2);
        g[i * 4] += b * x * 3;
        g[i * 4 + 1] += b * y * 3;
        g[i * 4 + 2] += b;
        g[i * 4 + 3] += e * hid[i];
      }
    });
    step++;
    // Adam: steadier, faster steps than plain gradient descent
    for (let i = 0; i < g.length; i++) {
      const v = g[i] / data.length;
      m1[i] = .9 * m1[i] + .1 * v;
      m2[i] = .99 * m2[i] + .01 * v * v;
      w[i] -= .05 * (m1[i] / (1 - .9 ** step)) / (Math.sqrt(m2[i] / (1 - .99 ** step)) + 1e-8);
    }
  }
  function draw() {
    acc = data.filter(([x, y, t]) => +(think(x, y) > .5) === t).length / data.length;
    if (ctx) {
      const R = 44, s = W / R;
      for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
        const p = think((i + .5) / R * 2 - 1, (j + .5) / R * 2 - 1);
        ctx.fillStyle = `rgb(${150 - p * 140 | 0},${52 + p * 88 | 0},${78 + p * 72 | 0})`;
        ctx.fillRect(i * s, j * s, s + .6, s + .6);
      }
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#050c46';
      data.forEach(([x, y, t]) => { ctx.beginPath(); ctx.arc((x + 1) / 2 * W, (y + 1) / 2 * W, Math.max(4, W / 70), 0, 7); ctx.fillStyle = t ? '#2ff3e4' : '#ffb3a3'; ctx.fill(); ctx.stroke(); });
    }
    const hy = i => 95 + (i - (H - 1) / 2) * 23;
    const wire = (x1, y1, x2, y2, v) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${v > 0 ? '#2ff3e4' : '#ff9a85'}" stroke-width="${clamp(Math.abs(v) * 1.2, .6, 8).toFixed(1)}" opacity=".8"/>`;
    const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e3e4fc" stroke="#070c3a" stroke-width="3"/>`;
    let s = '', d = dot(24, 65, 13) + dot(24, 125, 13) + dot(216, 95, 15);
    for (let i = 0; i < H; i++) {
      s += wire(24, 65, 120, hy(i), w[i * 4]) + wire(24, 125, 120, hy(i), w[i * 4 + 1]) + wire(120, hy(i), 216, 95, w[i * 4 + 3]);
      d += dot(120, hy(i), 11);
    }
    $('#wires').innerHTML = s + d;
    say($('#count'), `${H} ${H === 1 ? 'neuron' : 'neurons'}`);
    $('#less').disabled = H <= 1;
    $('#more').disabled = H >= 8;
    say($('#train'), running ? 'Pause' : step ? 'Keep learning' : 'Start learning');
    $('#nn-note').textContent = `Pattern: ${PATTERNS[which][0]}. ${step} passes over ${data.length} dots. Thicker wires matter more.`;
    const p = Math.round(acc * 100);
    say($('#nn-verdict'), !step ? 'Untrained: just guessing' : acc >= .95 ? `Learned it! ${p}% sorted` : running ? `${p}% sorted` : step >= 600 ? `Stuck at ${p}%. Add a neuron?` : `Paused at ${p}%`);
  }
  function loop() {
    if (!running) return;
    for (let i = 0; i < 3; i++) learn();
    if (step % 600 === 0) running = false;
    draw();
    if (acc >= .95) finish('nn');
    if (acc > .985 && running) { running = false; draw(); }
    if (running) requestAnimationFrame(loop);
  }
  const fresh = () => { running = false; brain(); draw(); };
  $('#train').addEventListener('click', () => { running = !running; draw(); if (running) requestAnimationFrame(loop); });
  $('#less').addEventListener('click', () => { if (H > 1) { H--; fresh(); } });
  $('#more').addEventListener('click', () => { if (H < 8) { H++; fresh(); } });
  $('#pattern').addEventListener('click', () => { which = (which + 1) % PATTERNS.length; dots(); fresh(); });
  dots();
  fit($('#field'), (c, width) => { ctx = c; W = width; draw(); });
  fresh();
}

/* ================= Chapter three: industries ================= */
{
  // name, x%, y%, icon, what data does there
  const IND = [
    ['Healthcare', 50, 5, 'M12 21C4 15 2 11 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 7-10 13ZM5 11H9L11 8L13 14L15 11H19', 'Doctors compare a new scan with thousands of older ones to spot an illness sooner.'],
    ['Sports', 76, 14, 'M14 2a2 2 0 1 0 .1 0M6 11L10 8L14 9L15 13L19 13M13 9L10 15L14 18L13 22M10 15L8 19L4 19', 'Coaches track every run and pass to plan training and see when a player needs rest.'],
    ['Finance', 87, 31, 'M3 7c0-4 12-4 12 0s-12 4-12 0V17c0 4 12 4 12 0V7M3 12c0 4 12 4 12 0M18 10c4 1 4 9 0 10', 'Banks learn what your normal spending looks like, so a strange payment stands out.'],
    ['Agriculture', 88, 50, 'M7 13a4 4 0 1 0 .1 0M18 16a2.5 2.5 0 1 0 .1 0M11 18H15M5 12V4H12L14 11H20V15', 'Farmers use soil and weather readings to water each field only when it needs it.'],
    ['Entertainment', 86, 69, 'M3 10H21V20H3ZM3 10L2 6L19 2L20 6ZM8 5L10 9M13 4L15 8M10 13V17L14 15Z', 'Streaming apps look at what people like you finished watching to suggest your next show.'],
    ['Space', 76, 86, 'M9 15C9 8 14 3 21 3C21 10 16 15 9 15ZM9 15L5 14L8 10M9 15L10 19L14 16M4 20L7 17M15 9h.1', 'Telescopes send back more pictures than people could ever check, so computers search them for new planets.'],
    ['Climate', 50, 95, 'M5 19C3 9 9 4 21 3C21 15 15 20 6 18M3 22C6 15 10 11 15 9', 'Scientists join up many years of temperature records to see how the planet is changing.'],
    ['E-commerce', 24, 86, 'M2 4H5L8 15H18L21 7H6M9 20h.1M17 20h.1', 'Shops study past orders to guess what will sell, and keep it in stock near you.'],
    ['Law', 14, 69, 'M12 3V21M7 21H17M4 7H20M5 7L2 14H8ZM19 7L16 14H22Z', 'Lawyers search huge libraries of old cases in seconds to find the ones that matter.'],
    ['Manufacturing', 12, 50, 'M3 21V11L8 14V11L13 14V11H15L16 3H19L21 21ZM7 18H8M12 18H13M17 18H18', 'Sensors listen to machines and warn people before a part breaks.'],
    ['Politics', 13, 31, 'M3 21H21M4 18H20M6 18V11M10 18V11M14 18V11M18 18V11M4 11H20C19 6 15 5 12 5S5 6 4 11ZM12 5V2', 'Surveys and census counts show what people need, and where schools and roads should go.'],
    ['Music', 24, 14, 'M9 18V5L20 3V16M6 15a3 3 0 1 0 .1 0M17 13a3 3 0 1 0 .1 0', 'Music apps notice which songs get played together and turn them into playlists.']
  ];
  const web = $('#web'), plugged = new Set();
  $('.cables').innerHTML = IND.map(d => `<line x1="50" y1="50" x2="${d[1]}" y2="${d[2]}"/>`).join('');
  web.insertAdjacentHTML('beforeend', IND.map(d => `<button type="button" class="node" style="--x:${d[1]}%;--y:${d[2]}%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d[3]}"/></svg>${d[0]}</button>`).join(''));
  const nodes = $$('.node', web), lines = $$('.cables line');
  const choose = i => {
    plugged.add(i);
    nodes.forEach((b, k) => {
      b.setAttribute('aria-pressed', k === i);
      b.classList.toggle('on', plugged.has(k));
      lines[k].classList.toggle('on', plugged.has(k));
      lines[k].classList.toggle('now', k === i);
    });
    $('#fact-title').textContent = IND[i][0];
    $('#fact-text').textContent = IND[i][4];
    $('#plugged').textContent = plugged.size === 12 ? 'All 12 industries plugged in. Data really is everywhere.' : `${plugged.size} of 12 plugged in`;
    setMood($('#core-tron'), plugged.size === 12 ? 'happy' : 'wink', IND[i][0].toUpperCase());
  };
  nodes.forEach((b, i) => b.addEventListener('click', () => choose(i)));
  choose(0);
}

/* ================= The end ================= */
$('#restart').addEventListener('click', () => {
  finished.clear();
  save();
  history.scrollRestoration = 'manual';
  history.replaceState(null, '', location.pathname + location.search);
  location.reload();
});
showProgress();
