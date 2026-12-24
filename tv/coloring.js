// Coloring book for the kitchen display: a "Color" chip on Today opens a book of tap-to-fill pages, with a shelf for each kid
// plus "My art" (everything they've colored). Drawings were made with Gemini and traced: pages/<slug>.svg has one fillable
// path per white area (data-f) under a single ink path; pages/<slug>.webp is its thumbnail.
// Areas with the same data-g are one thing cut up by the drawing (sky behind a stable, hills, bricks) and fill together.
// Colors are saved on this device as they go, by path order, so a redrawn page needs a new slug (or old colors land in the wrong spots).

const XMAS = ['Christmas tree', 'Nativity', 'Santa', 'Snowman', 'Reindeer', 'Gingerbread', 'Hot cocoa', 'Elf workshop'];
const FAMILY = ['Our family', 'Christmas at home', 'Mom & Dad', 'The boys', 'The girls', 'Building a snowman', 'Sledding', 'Sleepy dogs'];
const GIRLS = ['Gingerbread girl', 'Gingerbread boy & girl', 'Gingerbread tree', 'Gingerbread bakers']; // for the girls
const PAGES = {
  Josie: [...XMAS, ...GIRLS, 'Josie stocking', 'Angel', ...FAMILY, 'Capybara', 'Capybara babies', 'Unicorn', 'Unicorn princess', 'Flying unicorn', 'Castle', 'Princess carriage',
    'Butterfly', 'Mermaid', 'Fairy', 'Ballerina', 'Baby dragon', 'Tea party', 'Hot air balloon', 'Rainbow', 'Bunny', 'Teddy bear', 'Ladybug', 'Cupcake', 'Kitty', 'Ice cream'],
  Junie: [...XMAS, ...GIRLS, 'Junie stocking', 'Christmas pups', ...FAMILY, 'Capybara', 'Capybara babies', 'BFFs', 'BFFs at the lake', 'Bruce & Willow', 'Chickens', 'Hen & chick', 'Doghouse',
    'Roller coaster', 'Log flume', 'Ferris wheel', 'Puppy', 'Horse', 'Dolphin', 'Otters', 'Panda', 'Koala', 'Penguin', 'Giraffe', 'Piggy', 'Fox', 'Turtle', 'Owl', 'Elephant'],
  Louie: [...XMAS, 'Louie stocking', 'Snowman slugger', ...FAMILY, 'Capybara', 'Capybara babies', 'Race car', 'Monster truck', 'Police car', 'Fire truck', 'Garbage truck', 'Digger', 'Helicopter', 'Train',
    'Submarine', 'T. rex', 'Triceratops', 'Shark', 'Rocket', 'Astronaut', 'Robot', '3D printer', 'Action hero', 'Batter up', 'Pitcher', 'Ballpark', 'Jersey', 'Glove & ball', 'Bats & helmet', 'Ballpark snacks'],
  Judah: ['Ninja', 'Ninja dojo', 'Ninja dragon', 'Hero squad', 'Giant robot', 'Pirate', 'Pirate ship', 'Viking ship', 'Treasure chest', 'Treasure map', 'Knight', 'Jousting knight', 'Sword & shield',
    'Dragon & castle', 'Mighty lion', 'Winter castle', 'Sea serpent', 'Treehouse', 'Pizza', 'Burger & fries', 'Taco & donut', 'Pancakes', 'Arcade', 'My name', 'Christmas ninja', 'Judah stocking', ...XMAS,
    'T. rex', 'Triceratops', 'Capybara', 'Capybara babies'],
};
// Josie and Junie like each other's pages, so each shelf ends with the other's (each still colors her own copy)
const sisters = [...new Set([...PAGES.Josie, ...PAGES.Junie])];
for (const k of ['Josie', 'Junie']) PAGES[k] = [...new Set([...PAGES[k], ...sisters])];
const ART = 'My art';
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const title = (name, who) => (name === `${who} stocking` ? 'My stocking' : name.replace(' stocking', '’s stocking'));
const url = (name, ext) => new URL(`pages/${slug(name)}.${ext}?v=3`, import.meta.url).href;
const drawing = (name) => fetch(url(name, 'svg')).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))));

// Shaded crayons: [name, colors from corner to corner]. The ids are saved with the kids' art, so don't rename them.
const SHADED = {
  cbblack: ['Shiny black', ['#4a4856', '#8b8c9e', '#53515f', '#454352']], // black dogs: light enough that the lines still show
  cbsilver: ['Silver', ['#a9b0ba', '#f4f7fa', '#b4bbc5', '#dfe4ea', '#98a0ac']],
  cbgold: ['Gold', ['#d49a1c', '#fff0a8', '#e6b12e', '#ffdf70', '#c0840f']],
  cbrose: ['Rose gold', ['#d08a7c', '#ffe1d6', '#e0a294', '#f6c6b8', '#c07a6e']],
  cbrb: ['Rainbow', ['#ff4d4d', '#ffa23d', '#ffe03d', '#4ddc6a', '#3db3ff', '#9b5cff']],
};
const CRAYONS = [
  '#b3122e', '#e53935', '#ff4d6d', '#ff6eb4', '#ffc8dd', '#ff8a65', '#ffa23d', '#ffe03d', // reds, pinks, oranges, yellow
  '#b5ec9a', '#4ddc6a', '#1f9e4a', '#0f5c3a', '#2ec4b6', '#a7e3ff', '#3db3ff', '#2f5bd8', // greens, teal, blues
  '#1d2f6f', '#d9c2ff', '#aa5aff', '#6a2fb5', '#ffd2b3', '#e8b48c', '#b97a50', '#8a5a3c', // navy, purples, skin tones, brown
  '#5c3a21', '#ffffff', '#d6d6d6', '#9e9e9e', '#5f5d6b', '#465069', '#2a2233', // dark brown, white, grays, charcoal, midnight, black
  ...Object.keys(SHADED).map((id) => `url(#${id})`)];
const shaded = (c) => SHADED[c.slice(5, -1)];

// "Kid:slug" → { shape index: color }. Saved as they color, so it's all still there after a reload.
const KEY = 'fc:art';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const history = {}; // "Kid:slug" → taps to undo; kept while the display is open, so leaving a page doesn't lose them
// Act when the finger lands: a finger that slides a little sends no click. Click stays for keyboards (detail 0).
const press = (b, fn) => { b.onpointerdown = (e) => { if (e.isPrimary && !e.button) fn(); }; b.onclick = (e) => { if (!e.detail) fn(); }; };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

export const coloringChip = () => '<button class="banner cbchip" data-coloring>🖍️ Coloring</button>';

// Pinch or +/− to zoom a page (up to 4×), drag to move around while zoomed. Works on the viewBox, so lines stay sharp.
function zoomable(pic) {
  let x = 0, y = 0, w = 400, moved = 0;
  const pts = new Map();
  // scale by f, keeping the drawing under screen point (cx, cy) in place, then slide by (dx, dy) screen px
  const move = (f, cx, cy, dx = 0, dy = 0) => {
    const b = pic.getBoundingClientRect(), fx = (cx - b.left) / b.width, fy = (cy - b.top) / b.height, nw = Math.min(400, Math.max(100, w * f));
    const keep = (v, max) => Math.min(max, Math.max(0, v));
    x = keep(x + fx * (w - nw) - (dx / b.width) * nw, 400 - nw); y = keep(y + fy * (w - nw) * 0.75 - (dy / b.height) * nw * 0.75, 300 - nw * 0.75); w = nw;
    pic.setAttribute('viewBox', `${x} ${y} ${w} ${w * 0.75}`);
  };
  pic.onpointerdown = (e) => { if (!pts.size) moved = 0; pts.set(e.pointerId, [e.clientX, e.clientY]); };
  pic.onpointermove = (e) => {
    const old = pts.get(e.pointerId);
    if (!old) return;
    const now = [e.clientX, e.clientY], dx = now[0] - old[0], dy = now[1] - old[1];
    const other = [...pts].find(([id]) => id !== e.pointerId)?.[1];
    pts.set(e.pointerId, now);
    if (other) {
      const dist = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1;
      moved = 99; move(dist(old) / dist(now), (now[0] + other[0]) / 2, (now[1] + other[1]) / 2, dx / 2, dy / 2);
    } else if (w < 400 && (moved += Math.hypot(dx, dy)) > 14) move(1, 0, 0, dx, dy); // a wobbly little tap still colors
  };
  pic.onpointerup = pic.onpointercancel = pic.onpointerleave = (e) => pts.delete(e.pointerId);
  return { by: (f) => { const b = pic.getBoundingClientRect(); move(f, b.left + b.width / 2, b.top + b.height / 2); }, dragged: () => moved > 14 };
}

/** Full-screen coloring book in `el` (reuses the #bday overlay). kc(kid) gives each kid's calendar color. */
export function showColoring(el, kc, onClose) {
  let kid = 'Josie', crayon = '#ff6eb4';
  el.classList.add('cb');
  const paint = (root, key) => { const shapes = root.querySelectorAll('[data-f]'); Object.entries(saved[key] || {}).forEach(([i, f]) => shapes[i]?.setAttribute('fill', f)); };
  const lazy = new IntersectionObserver((seen) => seen.forEach(({ isIntersecting, target }) => { // colored pages swap their blank thumbnail for the real drawing
    if (!isIntersecting) return;
    lazy.unobserve(target);
    drawing(target.dataset.name).then((art) => { const box = target.querySelector('.cb-mini'); box.innerHTML = art; paint(box, target.dataset.key); }).catch(() => {});
  }));
  let open = 0; // which page was asked for last, so a slow one can't pop up over the shelf
  const shelf = () => {
    open++; lazy.disconnect();
    el.classList.remove('cb-open');
    const list = kid === ART ? Object.keys(PAGES).flatMap((k) => PAGES[k].filter((n) => saved[`${k}:${slug(n)}`]).map((n) => [k, n])) : PAGES[kid].map((n) => [kid, n]);
    el.querySelector('.cb-body').innerHTML = `
      <div class="cb-tabs">${[...Object.keys(PAGES), ART].map((k) => `<button class="cb-tab${k === kid ? ' on' : ''}" data-kid="${k}" style="--k:${k === ART ? '#c2347f' : k === 'Judah' ? '#d9620a' : kc(k) || '#aa5aff'}">${k}</button>`).join('')}</div>
      ${list.length ? '' : '<p class="cb-none">Nothing here yet. Color a page and it shows up here.</p>'}
      <div class="cb-grid">${list.map(([k, n]) => `<button class="cb-thumb" data-key="${k}:${slug(n)}" data-of="${k}" data-name="${n.replace('&', '&amp;')}"><span class="cb-mini"><img src="${url(n, 'webp')}" alt="" loading="lazy" width="400" height="300"></span><span>${title(n, k)}${kid === ART ? ` · ${k}` : ''}</span></button>`).join('')}</div>`;
    el.querySelectorAll('[data-kid]').forEach((b) => (b.onclick = () => { kid = b.dataset.kid; shelf(); }));
    el.querySelectorAll('.cb-thumb').forEach((b) => { b.onclick = () => page(b.dataset.of, b.dataset.name); if (saved[b.dataset.key]) lazy.observe(b); });
    el.querySelector('[data-back]').hidden = true;
  };
  const page = async (who, name) => {
    const key = `${who}:${slug(name)}`, mine = ++open;
    let art;
    try { art = await drawing(name); } catch { art = ''; }
    if (mine !== open) return;
    lazy.disconnect();
    el.classList.add('cb-open');
    el.querySelector('[data-back]').hidden = false;
    if (!art) { el.querySelector('.cb-body').innerHTML = '<p class="cb-none">That page didn’t load. Check the Wi-Fi and try again.</p>'; return; }
    el.querySelector('.cb-body').innerHTML = `${art}
      <div class="crayons">${CRAYONS.map((c) => `<button class="crayon${c === crayon ? ' on' : ''}" data-c="${c}" style="--c:${shaded(c) ? `linear-gradient(135deg,${shaded(c)[1]})` : c}" aria-label="${shaded(c)?.[0] || 'Crayon'}"></button>`).join('')}
        <div class="cb-tools"><button class="cb-clear" data-zoom="1.5" aria-label="Zoom out">−</button><button class="cb-clear" data-zoom="0.667" aria-label="Zoom in">+</button>
        <button class="cb-clear" data-undo disabled>↩ Undo</button>
        <button class="cb-clear" data-clear>Start over</button></div></div>`;
    const pic = el.querySelector('.cb-body > svg'), shapes = [...pic.querySelectorAll('[data-f]')];
    pic.classList.add('page'); pic.setAttribute('aria-label', `${title(name, who)} coloring page`);
    paint(pic, key);
    const zoom = zoomable(pic);
    el.querySelectorAll('[data-zoom]').forEach((b) => press(b, () => zoom.by(+b.dataset.zoom)));
    const now = (n) => saved[key]?.[n], undo = el.querySelector('[data-undo]'), past = (history[key] ||= []); // past: per tap, [area, color it had]
    const fill = (changes) => {
      const art = (saved[key] ||= {});
      changes.forEach(([n, c]) => { if (c) { art[n] = c; shapes[n].setAttribute('fill', c); } else { delete art[n]; shapes[n].removeAttribute('fill'); } });
      if (!Object.keys(art).length) delete saved[key];
      keep(); undo.disabled = !past.length;
    };
    const tap = (changes) => { past.push(changes.map(([n]) => [n, now(n)])); fill(changes); };
    undo.disabled = !past.length;
    press(undo, () => past.length && fill(past.pop()));
    shapes.forEach((p, n) => (p.onclick = () => {
      if (zoom.dragged() || now(n) === crayon) return;
      // the rest of the sky comes along, except bits already given a color of their own
      tap(shapes.flatMap((q, i) => (i === n || (p.dataset.g && q.dataset.g === p.dataset.g && now(i) === now(n)) ? [[i, crayon]] : [])));
    }));
    el.querySelectorAll('.crayon').forEach((b) => press(b, () => {
      crayon = b.dataset.c; el.querySelectorAll('.crayon').forEach((x) => x.classList.toggle('on', x === b));
    }));
    const clear = el.querySelector('[data-clear]'); // two taps, now that this erases saved art
    clear.onclick = () => {
      if (!saved[key]) return;
      if (clear.textContent === 'Start over') { clear.textContent = 'Erase it?'; setTimeout(() => (clear.textContent = 'Start over'), 3000); return; }
      tap(Object.keys(saved[key]).map((i) => [i])); clear.textContent = 'Start over';
    };
  };
  el.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>${Object.entries(SHADED).map(([id, [, cs]]) => `<linearGradient id="${id}" x1="0" x2="1" y2="${id === 'cbrb' ? 0 : 1}">${
      cs.map((c, i) => `<stop offset="${i / (cs.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}</defs></svg>
    <button class="bd-close cb-back" data-back hidden>‹ Pages</button><button class="bd-close" data-close>Done</button>
    <section class="bd-stage cb-body"></section>`;
  el.onclick = (ev) => ev.stopPropagation();
  el.querySelector('[data-back]').onclick = shelf;
  const close = () => { open++; lazy.disconnect(); el.hidden = true; el.innerHTML = ''; el.classList.remove('cb', 'cb-open'); onClose && onClose(); };
  el.querySelector('[data-close]').onclick = close;
  shelf();
  el.hidden = false;
  return close;
}

