// Mom's birthday surprise for the kitchen display (Jan 27). A chip on Today opens it: our house before sunrise
// with the five hens out front. Tap a hen and one of the kids hatches with a present; every kid makes the
// morning brighter, and all five light up the house. Add ?mombday to the display URL to preview it any day.
const DAY = '01-27', ART = new URL('./mom/', import.meta.url).href;
const KIDS = [
  ['Max', 'A game of catch', 'White'], ['Theo', 'A song on the violin', 'Black'], ['Junie', 'A chick to cuddle', 'Speckled'],
  ['Louie', 'A ride in the red car', 'Red'], ['Josie', 'A picture, just for you', 'Yellow'],
];
const img = (n, cls = '') => `<img class="${cls}" src="${ART}${n}.webp" alt="" draggable="false">`;

export const isMomBday = (today) => today.slice(5) === DAY || /[?&]mombday/.test(location.search);

export function momChip(today) {
  return isMomBday(today) ? `<button class="banner momchip" data-mombday>${img('hen4')}Mom, the hens have something for you!</button>` : '';
}

export function showMomBday(el, onClose) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timers = [], later = (f, ms) => timers.push(setTimeout(f, reduce ? 0 : ms));
  el.className = 'mom';
  el.innerHTML = `${img('dawn', 'mom-bg')}${img('party', 'mom-bg mom-sun')}
    <canvas class="bd-fx"></canvas>
    <button class="bd-close" data-close>Done</button>
    <div class="mom-sign" role="status"><h1>Good morning, Mom</h1><p>The hens are up early. Tap one to see what she’s sitting on.</p></div>
    <div class="mom-row">${KIDS.map(([k, , c], i) => `<button class="mom-nest" style="--i:${i}" data-hen="${i}" aria-label="${c} hen">
      ${img(`hen${i + 1}`, 'mom-hen')}${img('egg', 'mom-egg')}${img(k.toLowerCase(), 'mom-kid')}<span class="mom-tag"></span></button>`).join('')}</div>
    <div class="mom-party" aria-hidden="true">${img('dad', 'mom-dad')}${img('dogs', 'mom-dogs')}${img('flowers', 'mom-flowers')}${img('cake', 'mom-cake')}</div>`;

  /* ---------- hearts and feathers ---------- */
  const cv = el.querySelector('.bd-fx'), c = cv.getContext('2d');
  let bits = [], raf = 0;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener('resize', size);
  const COLORS = ['#e8505b', '#f6a5b8', '#ffd166', '#fff8ec', '#8ecae6'];
  const frame = () => {
    c.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter((b) => (b.life += 1) < 130);
    for (const b of bits) {
      b.vy += 0.07; b.vx *= 0.98; b.vy *= 0.98; b.x += b.vx; b.y += b.vy;
      c.save(); c.translate(b.x, b.y); c.rotate(Math.sin(b.life / 14 + b.r) * 0.6); c.scale(b.s, b.s);
      c.globalAlpha = Math.min(1, (130 - b.life) / 40); c.fillStyle = b.c; c.beginPath();
      if (b.heart) { c.moveTo(0, 7); c.bezierCurveTo(-12, -2, -6, -11, 0, -4); c.bezierCurveTo(6, -11, 12, -2, 0, 7); } else c.ellipse(0, 0, 3, 9, 0, 0, 7);
      c.fill(); c.restore();
    }
    raf = bits.length ? requestAnimationFrame(frame) : 0;
  };
  const burst = (x, y, n, v) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, p = v * (0.4 + Math.random() * 0.6);
      bits.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - 3, r: Math.random() * 6, s: 1 + Math.random(), c: COLORS[i % 5], heart: i % 3 > 0, life: 0 });
    }
    raf ||= requestAnimationFrame(frame);
  };

  /* ---------- hen, egg, kid ---------- */
  const sign = (h, p) => { el.querySelector('.mom-sign').innerHTML = `<h1>${h}</h1><p>${p}</p>`; };
  const middle = (n) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  let out = 0;
  const finale = () => {
    el.classList.add('lit');
    sign('Happy birthday, Mom!', 'We love you! Dad, Max, Theo, Junie, Louie and Josie');
    for (let i = 0; i < 5; i++) later(() => burst(cv.width * (0.1 + i * 0.2), cv.height * 0.35, 40, 9), 200 + i * 220);
  };
  el.querySelectorAll('[data-hen]').forEach((b) => (b.onclick = () => {
    const [kid, gift] = KIDS[b.dataset.hen];
    if (el.classList.contains('lit')) return burst(...middle(b), 24, 7);
    if (b.classList.contains('egg')) return;
    b.classList.add('egg');
    later(() => {
      out++;
      b.classList.add('hatched');
      b.setAttribute('aria-label', `${kid}: ${gift}`);
      b.querySelector('.mom-tag').innerHTML = `<b>${kid}</b>${gift}`;
      el.querySelector('.mom-sun').style.opacity = out / 5 * 0.7;
      burst(...middle(b), 30, 7);
      if (out < 5) sign(`It’s ${kid}!`, out === 4 ? 'One hen left.' : `${5 - out} hens to go.`);
      else { sign(`It’s ${kid}!`, 'That’s all five.'); later(finale, 1800); }
    }, 1300);
  }));
  el.onclick = (ev) => ev.stopPropagation();

  const close = () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); removeEventListener('resize', size); el.hidden = true; el.className = ''; el.innerHTML = ''; onClose?.(); };
  el.querySelector('[data-close]').onclick = close;
  el.hidden = false;
  return close;
}
