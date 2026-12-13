// Max's birthday surprise for the kitchen display (Dec 28). A chip on Today opens it:
// he pitches a 3-pitch strikeout (tap when the ball is in the zone), the jumbotron lights up with his
// player card, then he sets off one firework per year. Add ?maxbday to the display URL to preview it any day.
const NAME = 'Max', BORN = 2012, DAY = '12-28';

export const isMaxBday = (today) => today.slice(5) === DAY || /[?&]maxbday/.test(location.search);

export function maxChip(today) {
  if (!isMaxBday(today)) return '';
  return `<button class="banner mxchip" data-maxbday><span class="ball sm"></span>${NAME}, you’re up!</button>`;
}

const hue = (h, l = 60) => `hsl(${Math.round(h) % 360} 95% ${l}%)`;

export function showMaxBday(el, today, onClose) {
  const age = +today.slice(0, 4) - BORN;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.className = 'mx';
  el.innerHTML = `<canvas class="bd-fx"></canvas>
    <button class="bd-close" data-close>Done</button>
    <section class="bd-stage" data-stage="mound">
      <h1 class="mx-title">${NAME}, you’re on the mound.</h1>
      <p class="mx-sub">Bottom of the 9th. Strike him out to open your surprise.</p>
      <div class="mx-board"><span>B <i></i><i></i><i></i></span><span>S <i></i><i></i></span></div>
      <div class="zone"><div class="win"></div><span class="ball"></span></div>
      <p class="mx-call" data-call>&nbsp;</p>
      <button class="mx-btn" data-pitch>Pitch!</button>
    </section>
    <section class="bd-stage" data-stage="jumbo" hidden>
      <div class="jumbo"><div class="led">HAPPY BIRTHDAY</div><div class="led big">${NAME.toUpperCase()}</div></div>
      <div class="card">
        <div class="num">17</div>
        <div><b>${NAME} Ahlersmeyer</b><small>Pitcher · Mad Apple</small></div>
        <dl><div><dt>Age</dt><dd>${age}</dd></div><div><dt>Today</dt><dd>3 K</dd></div><div><dt>Next</dt><dd>Concordia</dd></div></dl>
      </div>
      <p class="mx-sub" data-left>Tap the sky for ${age} fireworks, one for every year.</p>
    </section>`;

  /* ---------- fireworks, one canvas ---------- */
  const cv = el.querySelector('.bd-fx'), c = cv.getContext('2d');
  let bits = [], rockets = [], raf = 0, alive = true;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener('resize', size);
  const boom = (x, y, h = Math.random() * 360, n = 90) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, v = 3 + Math.random() * 5;
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, h: h + Math.random() * 30, life: 0 });
    }
  };
  const launch = (x, y) => (reduce ? boom(x, y) : rockets.push({ x, y: cv.height, ty: y, h: Math.random() * 360 }));
  const frame = () => {
    if (!alive) return;
    c.clearRect(0, 0, cv.width, cv.height);
    rockets = rockets.filter((r) => {
      r.y -= Math.max(6, (r.y - r.ty) / 10);
      c.fillStyle = hue(r.h, 80); c.fillRect(r.x - 2, r.y, 4, 14);
      if (r.y - r.ty < 8) { boom(r.x, r.ty, r.h); return false; }
      return true;
    });
    bits = bits.filter((b) => (b.life += 1) < 90);
    bits.forEach((b) => {
      b.vy += 0.06; b.vx *= 0.97; b.vy *= 0.97; b.x += b.vx; b.y += b.vy;
      c.globalAlpha = 1 - b.life / 90; c.fillStyle = hue(b.h); c.fillRect(b.x - 2, b.y - 2, 4, 4);
    });
    c.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  const show = (name) => el.querySelectorAll('.bd-stage').forEach((s) => (s.hidden = s.dataset.stage !== name));

  /* ---------- the at-bat: ball slides across the zone, tap while it's in the green ---------- */
  const ball = el.querySelector('.zone .ball'), win = el.querySelector('.zone .win'), call = el.querySelector('[data-call]');
  const dots = (k, n) => el.querySelectorAll(`.mx-board span:nth-child(${k === 'b' ? 1 : 2}) i`).forEach((d, i) => d.classList.toggle('on', i < n));
  const WINDOWS = [[38, 24], [41, 18], [43, 13]]; // left %, width % — the zone gets smaller each strike
  let balls = 0, strikes = 0, pos = 0, dir = 1, last = 0, busy = false, moving = true;
  const setWin = () => { const [l, w] = WINDOWS[strikes]; win.style.left = `${l}%`; win.style.width = `${w}%`; };
  setWin();
  const slide = (now) => {
    if (!alive || !moving) return;
    const dt = last ? now - last : 16; last = now;
    pos += dir * dt * (0.06 + strikes * 0.025);
    if (pos > 100) { pos = 100; dir = -1; } else if (pos < 0) { pos = 0; dir = 1; }
    ball.style.left = `${pos}%`;
    requestAnimationFrame(slide);
  };
  requestAnimationFrame(slide);
  const pitch = () => {
    if (busy) return;
    const [l, w] = WINDOWS[strikes], hit = pos >= l && pos <= l + w;
    busy = true;
    if (hit) {
      strikes++; dots('s', strikes);
      call.textContent = strikes === 3 ? 'STRIKE THREE! 🔥' : `Strike ${strikes === 1 ? 'one' : 'two'}!`;
      const r = win.getBoundingClientRect(); boom(r.left + r.width / 2, r.top, 140, 60);
    } else {
      balls++; dots('b', balls);
      call.textContent = balls === 4 ? 'Ball four. Shake it off, new batter!' : 'Ball. Hit the green!';
    }
    call.classList.remove('pop'); void call.offsetWidth; call.classList.add('pop');
    if (strikes === 3) {
      moving = false;
      setTimeout(() => { show('jumbo'); for (let i = 0; i < 3; i++) setTimeout(() => launch(cv.width * (0.2 + i * 0.3), cv.height * 0.25), i * 350); }, reduce ? 300 : 1100);
      return;
    }
    if (balls === 4) setTimeout(() => { balls = 0; strikes = 0; dots('b', 0); dots('s', 0); setWin(); }, 900);
    else setWin();
    setTimeout(() => (busy = false), 350);
  };
  el.querySelector('[data-pitch]').onclick = (ev) => { ev.stopPropagation(); pitch(); };

  /* ---------- fireworks: one per year ---------- */
  let left = age;
  el.querySelector('[data-stage=jumbo]').onclick = (ev) => {
    if (!left) return;
    left--;
    launch(ev.clientX, ev.clientY);
    el.querySelector('[data-left]').textContent = left ? `${left} more!` : `Happy ${age}th, ${NAME}! Love, Mom & Dad`;
    if (!left) for (let i = 0; i < 6; i++) setTimeout(() => launch(cv.width * Math.random(), cv.height * (0.15 + Math.random() * 0.3)), 300 + i * 250);
  };
  el.onclick = (ev) => ev.stopPropagation();

  const close = () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', size); el.hidden = true; el.className = ''; el.innerHTML = ''; onClose && onClose(); };
  el.querySelector('[data-close]').onclick = (ev) => { ev.stopPropagation(); close(); };
  el.hidden = false;
  return close;
}
