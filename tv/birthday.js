// Josie's birthday surprise for the kitchen display (Dec 12). A pink chip on Today opens it:
// tap the present 3 times → it bursts open, the Pixel Wall unicorn gallops out on a rainbow, then she
// blows out her candles and can color a unicorn. Add ?bday to the display URL to preview it any day.
const NAME = 'Josie', BORN = 2020, DAY = '12-12';
const PINK = '#ff6eb4', PURPLE = '#aa5aff';

// Same unicorn as Pixel Wall (js/modes-kids.js)
const UNI = ['.................y', '................y.', '..............mww.', '.............mwwkw', '............mmwwwwww', '...........mmwwwwwwwp',
  '..........mmwww..ww', '..mm.....mmwww', '.mmmwwwwwwwwww', 'mmmwwwwwwwwwww', 'mm.wwwwwwwwwww', 'm..wwwwwwwwwww'];
const LEGS = [['...ww.ww...ww.ww', '...ww.ww...ww.ww', '...hh.hh...hh.hh'], ['..ww...ww.ww...ww', '..w.....w.w.....w', '..h.....h.h.....h']];

export const isBirthday = (today) => today.slice(5) === DAY || /[?&]bday/.test(location.search);

export function birthdayChip(today) {
  if (!isBirthday(today)) return '';
  return `<button class="banner bdchip" data-bday><img class="cem" src="../emoji/1f381.svg" alt="" width="20" height="20">${NAME}, tap me!</button>`;
}

const hue = (h, l = 60) => `hsl(${Math.round(h) % 360} 90% ${l}%)`;

/** Draws the Pixel Wall unicorn (scale px per pixel) with its mane cycling colors. */
function drawUni(c, x, y, s, t, leap) {
  const pal = { w: '#fff', y: '#ffc828', k: '#141414', p: PINK, h: '#b4b4c8', m: hue(t / 2.5, 72) };
  [...UNI, ...LEGS[leap ? 1 : Math.floor(t / 130) % 2]].forEach((row, r) =>
    [...row].forEach((ch, i) => { if (pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(Math.round(x + i * s), Math.round(y + r * s), s, s); } }));
}

export function showBirthday(el, today, onClose) {
  const age = +today.slice(0, 4) - BORN;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.innerHTML = `<canvas class="bd-fx"></canvas>
    <button class="bd-close" data-close>Done</button>
    <section class="bd-stage" data-stage="gift">
      <h1 class="bd-title">${[...`${NAME}, this is for you!`].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</h1>
      <button class="gift" aria-label="Open your present">
        <span class="lid"><i class="bow"></i></span><span class="box"></span><span class="tag">For ${NAME}</span>
      </button>
      <p class="bd-hint">Tap the present!</p>
    </section>
    <section class="bd-stage" data-stage="party" hidden>
      <h1 class="bd-big">${[...'HAPPY BIRTHDAY'].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}<br><b>${NAME.toUpperCase()}!</b></h1>
      <p class="bd-age">You’re <b>${age}</b>!</p>
      <div class="cake" aria-label="Birthday cake">
        <div class="candles">${Array.from({ length: age }, (_, i) => `<button class="candle" style="--h:${(i * 360) / age}" aria-label="Candle ${i + 1}"><i class="flame"></i></button>`).join('')}</div>
        <div class="tier top"></div><div class="tier bottom"></div><div class="plate"></div>
      </div>
      <p class="bd-hint" data-wish>Make a wish… then tap the candles to blow them out!</p>
      <button class="bd-btn" data-color hidden>🖍️ Color a unicorn</button>
    </section>
    <section class="bd-stage" data-stage="color" hidden>
      <h2 class="bd-sub">Color your unicorn, ${NAME}!</h2>
      <svg class="page" viewBox="0 0 400 300" aria-label="Unicorn coloring page">
        <defs><linearGradient id="bdrb" x1="0" x2="1">${['#ff4d4d', '#ffa23d', '#ffe03d', '#4ddc6a', '#3db3ff', '#9b5cff'].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
        <g stroke="#2a2233" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="#fff">
          <rect data-f x="2" y="2" width="396" height="296" rx="14"/>
          <circle data-f cx="58" cy="58" r="30"/>
          <path data-f d="M2 250 Q110 205 220 245 T398 235 V298 H2 Z"/>
          <path data-f d="M330 20 l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2 z"/>
          <path data-f d="M150 30 l5 10 11 1 -8 7 2 11 -10 -5 -10 5 2 -11 -8 -7 11 -1 z"/>
          <path data-f d="M40 175 c-12 -14 -32 0 -16 16 l16 14 16 -14 c16 -16 -4 -30 -16 -16 z"/>
          <path data-f d="M110 150 C70 140 60 190 80 215 C70 185 95 175 105 190 C95 165 115 160 118 165 Z"/>
          <rect data-f x="128" y="190" width="18" height="48" rx="6"/><rect data-f x="160" y="195" width="18" height="44" rx="6"/>
          <rect data-f x="232" y="195" width="18" height="44" rx="6"/><rect data-f x="262" y="190" width="18" height="48" rx="6"/>
          <rect data-f x="126" y="232" width="22" height="14" rx="4"/><rect data-f x="158" y="234" width="22" height="13" rx="4"/>
          <rect data-f x="230" y="234" width="22" height="13" rx="4"/><rect data-f x="260" y="232" width="22" height="14" rx="4"/>
          <ellipse data-f cx="205" cy="172" rx="98" ry="48"/>
          <path data-f d="M255 150 L272 85 L315 92 L300 165 Z"/>
          <ellipse data-f cx="318" cy="92" rx="42" ry="27" transform="rotate(18 318 92)"/>
          <path data-f d="M298 70 l2 -24 14 18 z"/>
          <path data-f d="M318 66 L352 14 L333 70 Z"/>
          <path data-f d="M300 66 C276 58 262 80 266 96 C256 104 254 122 260 136 C248 146 250 162 256 168 C262 150 270 140 274 132 C270 116 276 104 284 98 C284 84 292 74 300 72 Z"/>
          <circle cx="325" cy="88" r="4" fill="#2a2233" stroke="none"/>
          <path d="M325 70 L340 40 M330 60 L346 50" fill="none" stroke-width="2"/>
        </g>
      </svg>
      <div class="crayons">${['#ff4d6d', PINK, '#ffa23d', '#ffe03d', '#4ddc6a', '#3db3ff', PURPLE, '#8a5a3c', '#ffffff', 'url(#bdrb)']
        .map((c, i) => `<button class="crayon${i === 1 ? ' on' : ''}" data-c="${c}" style="--c:${c.startsWith('url') ? 'linear-gradient(90deg,#ff4d4d,#ffa23d,#ffe03d,#4ddc6a,#3db3ff,#9b5cff)' : c}" aria-label="${c.startsWith('url') ? 'Rainbow' : 'Crayon'}"></button>`).join('')}</div>
    </section>`;

  /* ---------- confetti + unicorn run, all on one canvas ---------- */
  const cv = el.querySelector('.bd-fx'), c = cv.getContext('2d');
  let bits = [], run = null, raf = 0, alive = true;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener('resize', size);
  const burst = (x, y, n = 140) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 12;
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 8, h: Math.random() * 360, r: Math.random() * 6, s: 6 + Math.random() * 8, life: 0 });
    }
  };
  const gallop = () => { if (!reduce) run = { t0: performance.now() }; };
  const frame = (now) => {
    if (!alive) return;
    c.clearRect(0, 0, cv.width, cv.height);
    if (run) {
      const p = (now - run.t0) / 3800, s = Math.max(8, Math.round(cv.height / 70)), uw = 20 * s;
      const x = -uw + p * (cv.width + uw * 2), base = cv.height * 0.72;
      const y = base - Math.abs(Math.sin(p * Math.PI * 3)) * cv.height * 0.18;
      for (let b = 0; b < 6; b++) { c.fillStyle = hue(b * 60); for (let tx = 0; tx < x + 4 * s; tx += s) c.fillRect(tx, y + (8 + b) * s + Math.sin((tx + now / 4) / 60) * s * 1.5, s, s); }
      drawUni(c, x, y, s, now, Math.sin(p * Math.PI * 3) > 0.6);
      if (p > 1) run = null;
    }
    bits = bits.filter((b) => (b.life += 1) < 160 && b.y < cv.height + 40);
    bits.forEach((b) => {
      b.vy += 0.35; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += 0.1;
      c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = hue(b.h); c.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); c.restore();
    });
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  const show = (name) => el.querySelectorAll('.bd-stage').forEach((s) => (s.hidden = s.dataset.stage !== name));

  /* ---------- the present: 3 taps ---------- */
  const gift = el.querySelector('.gift'), hint = el.querySelector('[data-stage=gift] .bd-hint');
  let taps = 0;
  gift.onclick = (ev) => {
    ev.stopPropagation();
    taps++;
    gift.classList.remove('shake'); void gift.offsetWidth; gift.classList.add('shake');
    gift.style.setProperty('--amp', `${taps * 5}deg`);
    if (taps < 3) { hint.textContent = taps === 1 ? 'Again! Harder!' : 'One more…!'; return; }
    gift.classList.add('pop');
    const r = gift.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 3, 220);
    setTimeout(() => { show('party'); gallop(); burst(innerWidth * 0.2, innerHeight * 0.3); burst(innerWidth * 0.8, innerHeight * 0.3); }, reduce ? 0 : 700);
  };

  /* ---------- candles ---------- */
  const candles = [...el.querySelectorAll('.candle')];
  candles.forEach((b) => (b.onclick = (ev) => {
    ev.stopPropagation();
    if (b.classList.contains('out')) return;
    b.classList.add('out');
    const left = candles.filter((x) => !x.classList.contains('out')).length;
    el.querySelector('[data-wish]').textContent = left ? `${left} more!` : `Your wish is on its way, ${NAME}! 🎉`;
    if (!left) {
      const r = el.querySelector('.cake').getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 240); setTimeout(gallop, 400);
      el.querySelector('[data-color]').hidden = false;
    }
  }));
  el.querySelector('[data-color]').onclick = (ev) => { ev.stopPropagation(); run = null; show('color'); };

  /* ---------- coloring page ---------- */
  let crayon = PINK;
  el.querySelectorAll('.crayon').forEach((b) => (b.onclick = (ev) => {
    ev.stopPropagation();
    el.querySelectorAll('.crayon').forEach((x) => x.classList.toggle('on', x === b));
    crayon = b.dataset.c;
  }));
  el.querySelectorAll('[data-f]').forEach((p) => (p.onclick = (ev) => { ev.stopPropagation(); p.setAttribute('fill', crayon); }));
  el.onclick = (ev) => ev.stopPropagation();

  const close = () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', size); el.hidden = true; el.innerHTML = ''; onClose && onClose(); };
  el.querySelector('[data-close]').onclick = (ev) => { ev.stopPropagation(); close(); };
  el.hidden = false;
  return close;
}
