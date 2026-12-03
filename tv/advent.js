// Advent tree for the kitchen display: 25 doors, one a day (Dec 1–25), taking turns youngest → oldest.
// Opening a door hangs its ornament on the tree and shows a joke. A missed day's door stays closed until someone
// opens it, and "Put it back" takes an ornament off so it can be opened again. Which doors are open is remembered
// on this screen (the first time, every day before today counts as opened).
const TURNS = ['Josie', 'Louie', 'Junie', 'Theo', 'Max'];
export const adventKid = (day) => TURNS[(day - 1) % TURNS.length];

// [emoji, ornament name, joke, punchline]. Dec 25 is the star on top.
const DAYS = [
  ['1f514', 'Bell', 'What do snowmen eat for breakfast?', 'Frosted Flakes!'],
  ['1f381', 'Present', 'What do you call an elf who sings?', 'A wrapper!'],
  ['26c4', 'Snowman', 'Why was the snowman looking through the bag of carrots?', 'He was picking his nose!'],
  ['1f36c', 'Candy', 'What does Santa say at the start of a race?', 'Ready, set, ho ho ho!'],
  ['1f98c', 'Reindeer', 'What do you call a reindeer with no eyes?', 'No eye-deer!'],
  ['1f9e6', 'Stocking', 'Why did the Christmas tree go to the barber?', 'It needed a trim!'],
  ['1f36a', 'Cookie', 'What did the gingerbread man put on his bed?', 'A cookie sheet!'],
  ['1f56f', 'Candle', 'What do snowmen call their kids?', 'Chill-dren!'],
  ['1f385', 'Santa', 'What do you call Santa when he takes a break?', 'Santa Pause!'],
  ['1f47c', 'Angel', 'How does a sheep say Merry Christmas?', 'Fleece Navidad!'],
  ['2744', 'Snowflake', 'Why is it so cold at Christmas?', 'Because it’s in Decembrrr!'],
  ['1f9f8', 'Teddy bear', 'What do you get if you cross a snowman and a dog?', 'Frostbite!'],
  ['1f411', 'Sheep', 'Where do snowmen keep their money?', 'In a snow bank!'],
  ['1f42a', 'Camel', 'Why did Rudolph get a bad report card?', 'He went down in history!'],
  ['1f384', 'Little tree', 'What do reindeer hang on their Christmas trees?', 'Horn-aments!'],
  ['1f9e4', 'Mittens', 'What do you call a cat on the beach at Christmas?', 'Sandy Claws!'],
  ['1f95b', 'Milk for Santa', 'What kind of pictures do elves take?', 'Elf-ies!'],
  ['1f6f7', 'Sled', 'How do you lift a frozen car?', 'With a jack frost!'],
  ['1f3b6', 'Carols', 'What’s every elf’s favorite music?', 'Wrap music!'],
  ['1f54a', 'Dove', 'What’s red and white and goes up and down?', 'Santa in an elevator!'],
  ['1f36b', 'Chocolate', 'Why does Santa go down the chimney?', 'Because it soots him!'],
  ['1f380', 'Bow', 'What did one ornament say to the other?', 'Quit hanging around!'],
  ['1f9e3', 'Scarf', 'What falls at the North Pole but never gets hurt?', 'Snow!'],
  ['1f451', 'Crown', 'What did Adam say the day before Christmas?', 'It’s Christmas, Eve!'],
  ['1f31f', 'Star', 'What goes “oh oh oh”?', 'Santa walking backwards! Merry Christmas! 🎄'],
];

// Where each day hangs on the tree (% of the tree box). Rows top to bottom; days are spread out so it fills evenly.
const ROWS = [[30, 2], [41, 3], [52, 4], [63, 4], [74, 5], [85, 6]];
const SPOTS = ROWS.flatMap(([y, n]) => {
  const half = (38 * (y - 10)) / 80 * 0.78; // tree half-width at this height, kept off the edges
  return Array.from({ length: n }, (_, i) => [50 + (n === 1 ? 0 : -half + (2 * half * i) / (n - 1)), y]);
});
const FILL = [21, 3, 14, 8, 0, 18, 11, 5, 23, 15, 1, 9, 19, 6, 12, 2, 22, 16, 4, 10, 20, 7, 13, 17]; // day → spot
const spot = (day) => (day === 25 ? [50, 6.5] : SPOTS[FILL[day - 1]]);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const keyOf = (today) => `fc:advent:${today.slice(0, 4)}`;
/** The set of opened door numbers this December. */
function opened(today) {
  try {
    const v = localStorage.getItem(keyOf(today));
    if (v) return new Set(JSON.parse(v));
  } catch {}
  return new Set(Array.from({ length: Math.min(dayOf(today), 26) - 1 }, (_, i) => i + 1)); // started before this existed
}
function save(today, set) { try { localStorage.setItem(keyOf(today), JSON.stringify([...set].sort((a, b) => a - b))); } catch {} }
/** Advent day number (1–25) for a wall date in December, else 0. Dec 26–31 counts as 26 (tree finished). */
const dayOf = (today) => (today.slice(5, 7) === '12' ? Math.min(+today.slice(8), 26) : 0);

/** The chip on the Today column (Dec 1–31). */
export function adventChip(today, color) {
  const d = dayOf(today);
  if (!d) return '';
  const tree = '<img class="cem" src="../emoji/1f384.svg" alt="" width="20" height="20">';
  if (d <= 25 && !opened(today).has(d)) {
    const k = adventKid(d);
    return `<button class="banner advchip due" data-advent style="--c:${esc(color(k))}">${tree}${esc(k)}’s turn: open Dec ${d}</button>`;
  }
  return `<button class="banner advchip" data-advent>${tree}Advent tree</button>`;
}

/** Full-screen tree + doors. `color(kid)` gives the kid's color. */
export function showAdvent(el, today, color, onClose) {
  const d = dayOf(today);
  if (!d) return;
  const done = opened(today);
  save(today, done); // keeps the first-time "already opened" days
  const isOpen = (n) => done.has(n);
  const img = (n) => `<img src="../emoji/${DAYS[n - 1][0]}.svg" alt="" draggable="false">`;
  const orn = (n) => {
    const [x, y] = spot(n), k = adventKid(n);
    return `<div class="orn ${n === 25 ? 'star' : ''}" data-orn="${n}" style="left:${x}%;top:${y}%;--c:${esc(color(k))}">${img(n)}${n === 25 ? '' : `<b>${esc(k[0])}</b>`}</div>`;
  };
  const door = (n) => {
    const k = adventKid(n), st = isOpen(n) ? 'open' : n === d ? 'today' : n < d ? 'missed' : 'later';
    return `<button class="door ${st}" data-door="${n}" style="--c:${esc(color(k))}" aria-label="December ${n}, ${esc(k)}">
      <span class="inside">${img(n)}</span>
      <span class="leaf"><b>${n}</b><small><i></i>${esc(k)}</small></span>
    </button>`;
  };
  const left = Math.max(0, 25 - d);
  el.innerHTML = `<div class="adv">
    <div class="treebox">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <rect x="45" y="88" width="10" height="11" rx="1.5" fill="#6b3f22"/>
        <path d="M50 8 L72 38 L64 38 L82 64 L72 64 L90 92 L10 92 L28 64 L18 64 L36 38 L28 38 Z" fill="#1f6b3a"/>
        <path d="M50 8 L72 38 L64 38 L82 64 L72 64 L90 92 L50 92 Z" fill="#185a30"/>
      </svg>
      ${Array.from({ length: 25 }, (_, i) => i + 1).filter(isOpen).map(orn).join('')}
    </div>
    <div class="side">
      <header><h1>Advent</h1><p>${d > 25 ? 'Merry Christmas!' : left === 0 ? 'Christmas Day!' : `${left} ${left === 1 ? 'sleep' : 'sleeps'} till Christmas`}</p><button class="close" data-close>Done</button></header>
      <div class="doors">${Array.from({ length: 25 }, (_, i) => door(i + 1)).join('')}</div>
      <div class="joke" hidden></div>
    </div>
  </div>`;

  const joke = el.querySelector('.joke');
  const tell = (n, fresh) => {
    const [, name, q, a] = DAYS[n - 1], k = adventKid(n);
    joke.innerHTML = `<div class="jk-who">${fresh ? `${esc(k)} found the ${esc(name.toLowerCase())}!` : `Dec ${n} · ${esc(k)}’s ${esc(name.toLowerCase())}`}</div>
      <div class="jk-q">${esc(q)}</div><div class="jk-row"><button class="jk-a" data-answer>Tap for the answer</button><button class="jk-back" data-back>Put it back</button></div>`;
    joke.hidden = false;
    joke.querySelector('[data-back]').onclick = (ev) => {
      ev.stopPropagation();
      done.delete(n); save(today, done);
      el.querySelector(`[data-orn="${n}"]`)?.remove();
      const b = el.querySelector(`[data-door="${n}"]`);
      b.classList.replace('open', n === d ? 'today' : 'missed');
      joke.innerHTML = `<div class="jk-q">The ${esc(name.toLowerCase())} is back behind door ${n} — ${esc(k)} can open it again.</div>`;
    };
    joke.querySelector('[data-answer]').onclick = (ev) => { ev.stopPropagation(); ev.currentTarget.outerHTML = `<div class="jk-a shown">${esc(a)}</div>`; };
  };
  el.querySelectorAll('[data-door]').forEach((b) => (b.onclick = (ev) => {
    ev.stopPropagation();
    const n = +b.dataset.door;
    if (b.classList.contains('open')) return tell(n, false);
    if (b.classList.contains('later')) {
      joke.innerHTML = `<div class="jk-q">No peeking! Dec ${n} is ${esc(adventKid(n))}’s door.</div>`; joke.hidden = false;
      b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
      return;
    }
    done.add(n); save(today, done);
    b.classList.remove('today', 'missed'); b.classList.add('open');
    // The ornament flies from the door up to its spot on the tree.
    const box = el.querySelector('.treebox');
    box.insertAdjacentHTML('beforeend', orn(n));
    const target = box.querySelector(`[data-orn="${n}"]`), from = b.querySelector('.inside img').getBoundingClientRect(), to = target.getBoundingClientRect();
    target.style.visibility = 'hidden';
    const fly = document.createElement('div');
    fly.className = `${target.className} fly`; fly.style.cssText = target.style.cssText; fly.style.visibility = '';
    fly.innerHTML = target.innerHTML;
    Object.assign(fly.style, { position: 'fixed', left: `${from.left + from.width / 2}px`, top: `${from.top + from.height / 2}px`, width: `${to.width}px`, height: `${to.height}px` });
    el.appendChild(fly);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const land = () => { fly.remove(); target.style.visibility = ''; target.classList.add('landed'); tell(n, true); };
    if (reduce || !fly.animate) return land();
    setTimeout(() => {
      fly.animate([{ transform: 'translate(-50%,-50%) scale(1.6)' }, { transform: `translate(calc(-50% + ${to.left + to.width / 2 - from.left - from.width / 2}px), calc(-50% + ${to.top + to.height / 2 - from.top - from.height / 2}px)) scale(1)` }],
        { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = land;
    }, 650); // let the door swing open first
  }));
  const close = () => { el.hidden = true; el.innerHTML = ''; onClose && onClose(); };
  el.querySelector('[data-close]').onclick = (ev) => { ev.stopPropagation(); close(); };
  el.hidden = false;
  return close;
}

// self-check: everyone gets five turns, Max gets the star, and every day has its own spot
if (TURNS.map((k) => DAYS.filter((_, i) => adventKid(i + 1) === k).length).some((n) => n !== 5) || adventKid(25) !== 'Max'
  || DAYS.length !== 25 || new Set(FILL).size !== 24 || SPOTS.length !== 24) console.error('advent: bad setup');
