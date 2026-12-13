// Christmas morning on the kitchen display (Dec 25). A chip on Today opens it: snow, a sleigh flies past,
// and there's a present under the tree for each kid (youngest first). Each opens to a joke; once they're all
// open, the Christmas story verse. Add ?xmas to the display URL to preview it any day.
const KIDS = ['Josie', 'Louie', 'Junie', 'Theo', 'Max'];
const JOKES = {
  Josie: ['What do you call a unicorn at the North Pole?', 'A snow-nicorn!'],
  Louie: ['Why did Santa’s helper go to the doctor?', 'He had low elf-esteem!'],
  Junie: ['What do you call a reindeer on a roller coaster?', 'A sleigh ride!'],
  Theo: ['Why can’t the Christmas tree play basketball?', 'It’s always getting needled!'],
  Max: ['What’s Santa’s favorite pitch?', 'The snow-ball!'],
};

export const isXmas = (today) => today.slice(5) === '12-25' || /[?&]xmas/.test(location.search);

export function xmasChip(today) {
  if (!isXmas(today)) return '';
  return '<button class="banner xmchip" data-xmas><img class="cem" src="../emoji/1f384.svg" alt="" width="20" height="20">Merry Christmas! Tap me</button>';
}

// Little pixel sleigh with one reindeer (r = red nose). Drawn with the reindeer in front, flying left to right.
const SLEIGH = ['..b.b..............', '...bb..............', '..bbbr.....rr.....r', '.bbbb......rrrrrrrr', 'bb..b.......rrrrrr.', 'b...b.......y....y.', '............yyyyyyy'];

export function showXmas(el, colorOf, onClose) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.className = 'xm';
  el.innerHTML = `<canvas class="bd-fx"></canvas>
    <button class="bd-close" data-close>Done</button>
    <section class="bd-stage">
      <h1 class="xm-title">Merry Christmas!</h1>
      <p class="xm-sub" data-msg>There’s a present for everybody. Youngest first!</p>
      <div class="xm-tree"><img src="../emoji/1f384.svg" alt="">
        <div class="xm-gifts">${KIDS.map((k) => `<button class="xg" data-k="${k}" style="--c:${colorOf(k)}"><span class="xl"></span><span class="xb"></span><span class="xt">${k}</span></button>`).join('')}</div>
      </div>
      <div class="xm-joke" data-joke hidden></div>
    </section>`;

  /* ---------- snow + sleigh ---------- */
  const cv = el.querySelector('.bd-fx'), c = cv.getContext('2d');
  let raf = 0, alive = true, sleigh = null;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener('resize', size);
  const flakes = Array.from({ length: reduce ? 0 : 140 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3, v: 0.0008 + Math.random() * 0.0015 }));
  const fly = () => { if (!reduce) sleigh = { t0: performance.now() }; };
  const frame = (now) => {
    if (!alive) return;
    c.clearRect(0, 0, cv.width, cv.height);
    c.fillStyle = 'rgba(255,255,255,.85)';
    flakes.forEach((f) => { f.y += f.v; if (f.y > 1) { f.y = 0; f.x = Math.random(); } c.beginPath(); c.arc(f.x * cv.width + Math.sin(now / 900 + f.r * 9) * 12, f.y * cv.height, f.r, 0, 7); c.fill(); });
    if (sleigh) {
      const p = (now - sleigh.t0) / 5000, s = Math.max(6, Math.round(cv.height / 90));
      const x = -20 * s + p * (cv.width + 40 * s), y = cv.height * 0.16 + Math.sin(p * 9) * s * 3;
      const pal = { b: '#a0662f', r: '#d8263a', y: '#f2c14e' };
      SLEIGH.forEach((row, r) => [...row].forEach((ch, i) => { if (pal[ch]) { c.fillStyle = ch === 'r' && r === 2 && i < 8 ? '#ff2b2b' : pal[ch]; c.fillRect(x + (i < 8 ? i + 12 : i - 11) * s, y + r * s, s, s); } }));
      if (p > 1) sleigh = null;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  setTimeout(fly, 600);

  /* ---------- presents, in turn ---------- */
  const joke = el.querySelector('[data-joke]'), msg = el.querySelector('[data-msg]');
  let next = 0;
  el.querySelectorAll('.xg').forEach((g) => (g.onclick = (ev) => {
    ev.stopPropagation();
    const k = g.dataset.k;
    if (g.classList.contains('open')) return;
    if (k !== KIDS[next]) { g.classList.remove('nope'); void g.offsetWidth; g.classList.add('nope'); msg.textContent = `${KIDS[next]} goes first!`; return; }
    g.classList.add('open'); next++;
    const [q, a] = JOKES[k];
    joke.hidden = false;
    joke.innerHTML = `<b style="color:${colorOf(k)}">${k}’s present</b><div class="jq">${q}</div><button class="ja">Tell me!</button>`;
    joke.querySelector('.ja').onclick = (e) => { e.stopPropagation(); e.target.outerHTML = `<div class="jans">${a}</div>`; };
    msg.textContent = next < KIDS.length ? `Next up: ${KIDS[next]}!` : '';
    if (next === KIDS.length) setTimeout(() => {
      joke.insertAdjacentHTML('beforeend', '<div class="verse">“For unto you is born this day in the city of David a Saviour, which is Christ the Lord.” <small>Luke 2:11</small></div>');
      msg.textContent = 'Love, Mom & Dad 🎄';
      fly();
    }, 2500);
  }));
  el.onclick = (ev) => ev.stopPropagation();

  const close = () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', size); el.hidden = true; el.className = ''; el.innerHTML = ''; onClose && onClose(); };
  el.querySelector('[data-close]').onclick = (ev) => { ev.stopPropagation(); close(); };
  el.hidden = false;
  return close;
}
