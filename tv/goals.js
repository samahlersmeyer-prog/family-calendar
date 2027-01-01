// New Year's resolutions for the kitchen display, run as a race. Everyone picks up to three (their own words, or an idea for
// their age) and a number of days a week. Tick each day off (today or yesterday only, so nobody fills in a week at the end).
// Hit every number by Saturday night and your buddy moves up a step; miss and it stays put. Ten steps reach the flag, every
// season is a fresh climb, and the family sets the stakes. A resolution with no number gets a Sunday check-in (great, okay, tough).
// Art is in tv/trail/ (drawn with Gemini). Saved with the family's lists (list 'goal'), one item per resolution: `date` is the
// day it was made, `days` is [days a week], and `log` has one entry a week: "2027-01-03:g" for a check-in, or
// "2027-01-03:5/024" for a counted week (Sunday's date, the number to hit, which weekdays were ticked).
// From Dec 26 the screen moves on to next year's resolutions.
import { addDays, dow } from '../lib/tz.js?v=54';

const MAX = 3;
const FACES = { g: ['1f604', 'Great'], o: ['1f642', 'Okay'], t: ['1f62c', 'Tough'] };
const TIPS = [
  'Tough weeks happen. What’s the smallest version you could do tomorrow?',
  'Try hooking it to something you already do, like right after breakfast.',
  'Ask somebody in the family to do it with you this week.',
  'Missed days don’t count against you. Just start again tonight.',
];
const BUDDIES = { capybara: 'Capybara', unicorn: 'Unicorn', axolotl: 'Axolotl', lab: 'Black lab', golden: 'Golden puppy', fox: 'Fox', bear: 'Bear', tiger: 'Tiger',
  dragon: 'Dragon', dino: 'T. rex', shark: 'Shark', penguin: 'Penguin', panda: 'Panda', rabbit: 'Rabbit', moose: 'Moose' };
// The picture for each kind of idea
const ART = { Kindness: 'kindness', Faith: 'faith', 'Sports & moving': 'sports', 'Reading & school': 'reading', 'Helping at home': 'helping', 'Something new': 'new',
  Family: 'family', Health: 'health', 'Home & work': 'house', 'Just for me': 'me' };
const STEPS = 10; // good weeks to the top; a season has 13, so there's room to miss a few
const SEASONS = ['winter', 'spring', 'summer', 'fall'];
// The trail in the pictures, bottom to top (% of the picture). All four seasons share it.
const TRAIL = [[7, 95], [23, 90], [42, 88], [60, 87.5], [73, 84], [80, 76], [77.5, 69], [68, 65], [55, 63], [44, 61], [38, 56.5], [41, 51], [52, 48.5], [65, 46], [75, 43], [79, 38.5], [76, 33.5], [71.5, 30], [73, 26], [77, 22.5]];
/** A spot on the trail, `t` steps up from the bottom. */
function spot(t) {
  const len = (i) => Math.hypot(TRAIL[i + 1][0] - TRAIL[i][0], (TRAIL[i + 1][1] - TRAIL[i][1]) * 0.5625);
  let left = (Math.min(t, STEPS) / STEPS) * TRAIL.slice(1).reduce((n, _, i) => n + len(i), 0), i = 0;
  while (i < TRAIL.length - 2 && left > len(i)) left -= len(i++);
  const k = Math.min(1, left / len(i));
  return [0, 1].map((a) => TRAIL[i][a] + (TRAIL[i + 1][a] - TRAIL[i][a]) * k);
}
const LINEUP = Object.keys(BUDDIES); // stand-ins for the practice climb
const pic = (name, cls = '', alt = '') => `<img src="trail/${name}.webp" alt="${alt}" class="${cls}" draggable="false">`;

// Ideas by age, so a six-year-old and a teenager both have a fair shot at hitting their number.
const AGE = { Josie: 'little', Louie: 'little', Junie: 'middle', Theo: 'middle', Max: 'teen' }; // anyone else gets 'middle'
// [resolution, how you prove it, days a week]. Ideas with no number get a Sunday check-in question instead.
const KID_IDEAS = {
  little: {
    'Helping at home': [
      ['Make my bed before breakfast', 'Show a grown-up your bed', 6],
      ['Feed the dogs', 'The bowls are full', 5],
      ['Put 10 things away before bed', 'Count them out loud', 5],
      ['Shoes and backpack on the hook', 'They’re on the hook at dinner', 5],
      ['Set the table', 'Everyone has a fork', 4],
    ],
    'Reading & school': [
      ['Read one book with someone', 'Tell them who the book was about', 5],
      ['Practice writing for 5 minutes', 'Show your page', 4],
      ['Count to 100', 'Somebody listens to the whole thing', 3],
      ['Do 10 math cards', 'Somebody holds up the cards', 4],
    ],
    'Sports & moving': [
      ['20 jumping jacks', 'Somebody counts', 5],
      ['Throw and catch 20 times', 'Count the catches with someone', 4],
      ['Play outside for 20 minutes', 'Set the kitchen timer', 5],
      ['Balance on one foot for 30 seconds', 'Somebody times you, both feet', 4],
    ],
    Faith: [
      ['Say a bedtime prayer out loud', 'Mom or Dad hears it', 6],
      ['Say my Bible verse from memory', 'Say it with no help', 3],
      ['Pray before dinner', 'You lead it', 2],
    ],
    Kindness: [
      ['Do one job for a brother or sister', 'They say you did it', 3],
      ['Draw a picture for someone', 'You gave it to them', 2],
      ['Get ready without a reminder', 'Nobody had to ask twice', 4],
    ],
    'Something new': [
      ['Brush my teeth for 2 whole minutes', 'Use the timer, morning and night', 6],
      ['Try one bite of something new', 'Somebody sees the bite', 2],
      ['Practice tying my shoes', 'Tie both by yourself', 4],
    ],
  },
  middle: {
    'Helping at home': [
      ['Make my bed before school', 'Mom or Dad sees it', 6],
      ['Do my chores before anyone asks', 'They’re checked off by dinner', 5],
      ['Empty the dishwasher', 'It’s empty', 3],
      ['Ten-minute room pickup', 'You can see the whole floor', 5],
      ['Take care of the chickens', 'Food, water, and eggs in the kitchen', 4],
      ['Help cook dinner', 'You made one part of it', 1],
    ],
    'Reading & school': [
      ['Read 20 minutes', 'Say your page number', 5],
      ['Homework done before screens', 'Show it finished', 4],
      ['Pack my backpack the night before', 'It’s by the door at bedtime', 4],
      ['Math facts: 30 in 2 minutes', 'Somebody times you', 4],
    ],
    'Sports & moving': [
      ['50 swings or 50 dribbles each hand', 'Count them out loud', 4],
      ['20 push-ups and 20 sit-ups', 'Somebody counts', 4],
      ['Run half a mile', 'Write down your time', 2],
      ['15 minutes of practice outside of team practice', 'Use the timer', 4],
    ],
    Faith: [
      ['Read one Bible story or chapter', 'Tell someone one thing from it', 4],
      ['Say my memory verse with no mistakes', 'Somebody checks the words', 3],
      ['Lead the dinner prayer', 'You say it', 1],
    ],
    Kindness: [
      ['One secret chore for someone', 'Tell Mom or Dad what it was', 2],
      ['15 minutes playing what a younger one picks', 'They pick, use the timer', 2],
      ['Write a note or card', 'It’s in the mail or in their hand', 1],
    ],
    'Something new': [
      ['Practice my instrument 15 minutes', 'Use the timer, door open', 5],
      ['Draw or build for 20 minutes', 'Show what you made', 3],
      ['No screens until I’ve been outside 30 minutes', 'Somebody saw you out there', 4],
    ],
  },
  teen: {
    'Helping at home': [
      ['Chores done by 7 with no reminders', 'They’re checked off by 7', 5],
      ['Cook dinner for the family', 'You ran the kitchen', 1],
      ['Do my own laundry, folded and put away', 'The basket is empty', 1],
      ['One job that isn’t on my list', 'Tell Mom or Dad what it was', 3],
    ],
    'Reading & school': [
      ['Read 30 minutes', 'Say your page number', 4],
      ['Homework done by 8', 'Nothing missing when you check grades', 4],
      ['Study 15 minutes past what’s assigned', 'Say what you studied', 3],
    ],
    'Sports & moving': [
      ['Run 2 miles', 'Write down your time', 3],
      ['Strength workout: 3 rounds', 'Write down your reps', 3],
      ['Stretch and arm care for 10 minutes', 'Use the timer', 5],
      ['Basketball: make 50 shots', 'Count makes, not takes', 3],
    ],
    Faith: [
      ['Read one Bible chapter', 'Say what it was about', 5],
      ['Lead family devotions', 'You read and ask the question', 1],
      ['Memorize a verse', 'Say it with no help', 1],
    ],
    Kindness: [
      ['20 minutes with a younger one, their pick', 'They say you played', 3],
      ['Help with a job before being asked', 'The person you helped says so', 3],
      ['Text or call a grandparent', 'They heard from you', 1],
    ],
    'Something new': [
      ['No screens after 9:30', 'Everything’s on the charger in the kitchen', 5],
      ['In bed by 10 on school nights', 'Lights are out', 4],
      ['Save part of what I earn', 'Show the jar or the balance', 1],
    ],
  },
};
const GROWNUP_IDEAS = {
  Health: [
    ['Work out', 'Write it down', 3],
    ['Walk 20 minutes', 'Bring a kid or a dog along', 4],
    ['In bed by 10:30', 'Lights are out', 5],
    ['Water before coffee', 'Finish the glass', 6],
    ['Phone out of the bedroom at night', 'It’s on the kitchen charger', 5],
  ],
  Family: [
    ['Phones away at dinner', 'The kids are the judges', 5],
    ['Read to the kids', 'They pick the book', 3],
    ['One-on-one time with one kid', 'Tell everyone whose turn it was', 1],
    ['Family game night', 'Who won?', 1],
    ['Date night twice a month', 'When is the next one?'],
  ],
  Faith: [
    ['Read the Bible 10 minutes', 'Share one thing at dinner', 5],
    ['Family devotions', 'Everybody was there', 5],
    ['Pray together before bed', 'Both of you', 5],
    ['Serve somewhere once a month', 'Where are you serving next?'],
  ],
  'Home & work': [
    ['Done with work by dinner', 'Laptop closed when the food’s ready', 4],
    ['Ten-minute pickup', 'Use the timer', 5],
    ['Plan the week together', 'It’s on the calendar', 1],
    ['Finish one house project a month', 'What’s this month’s project?'],
  ],
  'Just for me': [
    ['Read 20 minutes', 'Say your page number', 4],
    ['Practice something for 20 minutes', 'Play it or show it', 3],
    ['Send one encouraging note', 'Who got it?', 1],
    ['See a friend every other week', 'Who are you seeing next?'],
  ],
};
const ALL_IDEAS = [...Object.values(KID_IDEAS), GROWNUP_IDEAS].flatMap((x) => Object.values(x).flat());
const PROOF = Object.fromEntries(ALL_IDEAS.filter((i) => i[2])), QUESTIONS = Object.fromEntries(ALL_IDEAS.filter((i) => !i[2]));

// What the family is playing for, saved like a buddy (an item with no date): [title, a few to pick from]
const STAKES = {
  hit: ['Hit your number this week', ['Pick the Friday movie', 'Stay up 30 minutes later on Saturday', 'Pick Sunday dessert', 'Skip one chore']],
  miss: ['Miss it', ['Do one chore for someone who hit theirs', 'Last pick of seats in the car', 'Sunday dishes', 'No screens Saturday morning']],
  flag: ['First to the flag', ['Dinner out with Mom or Dad, just the two of you', 'Pick a family day out', 'Have a friend sleep over', 'Pick a new game or book']],
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (code) => `<img class="cem" src="../emoji/${code}.svg" alt="" width="20" height="20">`;
const nice = (d) => new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

/** Which year's resolutions a date belongs to. */
export const goalYear = (d) => +d.slice(0, 4) + (d.slice(5) >= '12-26' ? 1 : 0);
/** The first check-in: the Sunday after it was made, but not before the new year starts. */
export function firstCheck(date) {
  const jan1 = `${goalYear(date)}-01-01`, next = addDays(date, 1), from = next > jan1 ? next : jan1;
  return addDays(from, (7 - dow(from)) % 7);
}
const sunday = (d) => addDays(d, -dow(d));
const inWeek = (g, sun) => (g.log || []).find((x) => sunday(x.slice(0, 10)) === sun);
const thisWeek = (g, today) => inWeek(g, sunday(today));
/** The Sunday a counted resolution starts: the day it was made if that's a Sunday, else the next one (never before the year starts). */
const raceStart = (g) => firstCheck(addDays(g.date, -1) < `${goalYear(g.date)}-01-01` ? g.date : addDays(g.date, -1));
/** A counted week: { per, ticks: [weekdays], hit }. Once a week has a tick, its number is locked in. */
function count(g, sun) {
  const [per, ticks] = (inWeek(g, sun)?.slice(11) || '').split('/');
  const n = ticks ? +per : g.days[0];
  return { per: n, ticks: [...(ticks || '')].map(Number), hit: (ticks || '').length >= n };
}
/** How a resolution went in a week: 'hit', 'miss', 'face' (a check-in) or nothing. */
function result(g, sun) {
  const e = inWeek(g, sun);
  if (e?.includes('/')) return count(g, sun).hit ? 'hit' : 'miss';
  return e ? 'face' : g.days && raceStart(g) <= sun ? 'miss' : '';
}
export const checkDue = (g, today) => !g.days && today >= firstCheck(g.date) && !thisWeek(g, today);
const goalsOf = (items, today) => items.filter((i) => i.list === 'goal' && i.date && goalYear(i.date) === goalYear(today)).sort((a, b) => a.at - b.at);

const quarter = (d) => Math.floor((+d.slice(5, 7) - 1) / 3);
/** Steps up the trail in a season (0–3): the weeks with a check-in or a number hit, and no number missed. */
export function climbed(goals, season) {
  const weeks = new Set(goals.flatMap((g) => g.log || []).map((x) => sunday(x.slice(0, 10))).filter((d) => quarter(d) === season));
  return Math.min(STEPS, [...weeks].filter((w) => goals.every((g) => result(g, w) !== 'miss')).length);
}

const seasonOf = (today) => (sunday(today) < `${goalYear(today)}-01-01` ? 0 : quarter(sunday(today)));
/** Whoever is highest on the trail (ties share it), once two people are in the race. */
function leaders(goals, season) {
  const who = [...new Set(goals.map((g) => g.who))], up = who.map((k) => climbed(goals.filter((g) => g.who === k), season)), top = Math.max(0, ...up);
  return who.length > 1 && top ? who.filter((_, i) => up[i] === top) : [];
}

/** The chip on the Today column. */
export function goalChip(items, today) {
  const goals = goalsOf(items, today), due = goals.filter((g) => checkDue(g, today)).length, y = goalYear(today), ahead = leaders(goals, seasonOf(today));
  return `<button class="banner glchip ${due || !goals.length ? 'due' : ''}" data-goals>${img('1f3af')}${!goals.length ? `Make your ${y} resolutions` : due ? `Resolution check-in: ${due} to go` : `${y} resolutions${ahead.length === 1 ? `: ${esc(ahead[0])} leads` : ''}`}</button>`;
}

/** Full screen. `api` = { items(), put(item), del(id) }; put and del save right away and reject if the save fails. */
export function showGoals(el, today, kids, color, api, onClose) {
  const people = [...kids, 'Mom', 'Dad'], y = goalYear(today);
  let who = null, adding = false, picking = false, staking = false, edit = null, draft = '', per = 5, cat = '', msg = '', gone = null, fresh = null, demo = null;
  let season = seasonOf(today);
  const ideas = () => (kids.includes(who) ? KID_IDEAS[AGE[who] || 'middle'] : GROWNUP_IDEAS);
  const mine = (k) => goalsOf(api.items(), today).filter((g) => g.who === k);
  const buddyItem = (k) => api.items().find((i) => i.list === 'goal' && !i.date && i.who === k);
  const buddy = (k) => { const b = buddyItem(k)?.text; return BUDDIES[b] ? b : demo ? LINEUP[people.indexOf(k) % LINEUP.length] : ''; };
  const stake = (s) => api.items().find((i) => i.id === `stake-${s}`);
  const steps = (k) => climbed(mine(k), season);
  const seen = Object.fromEntries(people.map((k) => [k, steps(k)])); // where each buddy was last shown, so a new step can be walked
  const dot = (k) => `<span class="gl-dot" style="background:${esc(kids.includes(k) ? color(k) : '#475569')}">${esc(k[0])}</span>`;
  const past = (g) => (g.log || []).slice(-8).map((x) => { const f = FACES[x.slice(11)]; return f ? `<img src="../emoji/${f[0]}.svg" alt="${f[1]}">` : ''; }).join('');

  // This week's ticks for one person, all resolutions together: { done, per } or null before the race starts
  const tally = (k) => {
    const c = mine(k).filter((g) => g.days && raceStart(g) <= today).map((g) => count(g, sunday(today)));
    return c.length ? { done: c.reduce((n, x) => n + Math.min(x.ticks.length, x.per), 0), per: c.reduce((n, x) => n + x.per, 0) } : null;
  };
  const stakesBar = () => {
    const last = addDays(sunday(today), -7), was = (r) => people.filter((k) => { const all = mine(k).map((g) => result(g, last)); return r === 'miss' ? all.includes('miss') : all.includes('hit') && !all.includes('miss'); });
    const on = Object.keys(STAKES).filter(stake), hit = was('hit'), miss = was('miss');
    return `<button class="gl-stakes" data-stakes>${img('1f381')}<span>${on.length ? on.map((s) => `<b>${STAKES[s][0]}:</b> ${esc(stake(s).text)}`).join('<i></i>') : '<b>What are you playing for?</b> Tap to pick the prizes'}${hit.length || miss.length ? `<i></i><b>Last week:</b> ${[hit.length && `${esc(hit.join(', '))} hit it`, miss.length && `${esc(miss.join(', '))} missed`].filter(Boolean).join('; ')}` : ''}</span></button>`;
  };
  const stakesPage = () => `<div class="gl-goals">${Object.entries(STAKES).map(([s, [title, picks]]) => `<form class="gl-goal" data-stake-form="${s}"><h2>${title}</h2>
      <div class="gl-own"><input class="in" maxlength="100" autocomplete="off" enterkeyhint="done" aria-label="${title}" placeholder="Type your own" value="${esc(stake(s)?.text || '')}"><button class="btn">Save</button></div>
      <div class="gl-ideas">${picks.map((t) => `<button type="button" data-stake="${s}" data-text="${esc(t)}" aria-pressed="${stake(s)?.text === t}"><b>${esc(t)}</b></button>`).join('')}</div></form>`).join('')}</div>`;

  // Buddies on the same step stand side by side; the ones farther up are smaller.
  const place = (k) => {
    const n = seen[k], same = people.filter((x) => buddy(x) && seen[x] === n), i = same.indexOf(k), size = 1 - 0.045 * n;
    const [x, y] = spot(n), wide = (n === STEPS ? 4.6 : 6) * size, off = (i - (same.length - 1) / 2) * wide;
    const shift = Math.max(0, 5 - (x - ((same.length - 1) / 2) * wide)); // keep a crowd at the start on the picture
    return { x: x + off + shift, y: y + (i % 2 ? 1.4 : 0), dx: off + shift, size };
  };
  const board = () => { const ahead = demo ? [] : leaders(goalsOf(api.items(), today), season); return `<div class="gl-map"><div class="gl-scene">${pic(SEASONS[season], 'gl-bg')}${pic('flag', 'gl-flag')}
      ${people.filter(buddy).map((k) => { const p = place(k); return `<button class="gl-hiker" data-who="${esc(k)}" data-hiker="${esc(k)}" aria-label="${esc(k)}, ${seen[k]} of ${STEPS} steps" style="left:${p.x}%;top:${p.y}%;--s:${p.size};z-index:${Math.round(p.y * 10)}">${pic(buddy(k))}${demo?.faces[k] && seen[k] < STEPS ? `<span class="gl-bub">${img(FACES[demo.faces[k]][0])}</span>` : ''}</button>`; }).join('')}
    </div></div>
    ${stakesBar()}<div class="gl-people">${people.map((k) => {
    const gs = mine(k), t = demo ? null : tally(k), due = demo ? 0 : gs.filter((g) => checkDue(g, today)).length, tops = demo ? +(demo.medal || seen[k] >= STEPS) : SEASONS.filter((_, q) => climbed(gs, q) >= STEPS).length;
    return `<button class="gl-person ${due ? 'due' : ''}" data-who="${esc(k)}">${buddy(k) ? pic(buddy(k)) : dot(k)}
      <span><b>${ahead.includes(k) ? `<img class="cem" src="../emoji/1f451.svg" alt="In the lead">` : ''}${esc(k)}${tops ? `<span class="gl-tops" aria-label="${tops} summits">${pic('medal').repeat(tops)}</span>` : ''}</b><small>${demo && seen[k] < STEPS ? `${seen[k]} of ${STEPS} steps` : !buddy(k) ? 'Pick a buddy' : !gs.length && !demo ? 'Pick a goal' : due ? 'Check in!' : seen[k] >= STEPS ? 'At the top!' : t ? (t.done >= t.per ? 'Hit it!' : `${t.done} of ${t.per} days`) : gs.some((g) => g.days) ? 'Starts Sunday' : `${seen[k]} of ${STEPS} steps`}</small>${t ? `<span class="gl-bar"><i style="transform:scaleX(${t.done / t.per})"></i></span>` : ''}</span></button>`;
  }).join('')}</div>`; };

  const chooser = () => `<h2 class="gl-stuck">${esc(who)}, who’s climbing with you?</h2>
    <div class="gl-buddies">${Object.entries(BUDDIES).map(([b, name]) => `<button data-buddy="${b}" aria-pressed="${buddy(who) === b}">${pic(b)}<b>${name}</b></button>`).join('')}</div>`;

  // Walk a buddy from where it was last shown to where it is now.
  function walk(k) {
    const from = seen[k];
    seen[k] = steps(k);
    render();
    hop(k, from);
  }
  function hop(k, from, duration = 1800) {
    const to = seen[k], h = [...el.querySelectorAll('[data-hiker]')].find((x) => x.dataset.hiker === k);
    if (!h || to <= from || !h.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { dx } = place(k), n = 24;
    h.animate(Array.from({ length: n + 1 }, (_, i) => {
      const [x, y] = spot(from + ((to - from) * i) / n), end = i === n;
      return { left: end ? h.style.left : `${x + (dx * i) / n}%`, top: end ? h.style.top : `${y}%`, transform: `translate(-50%, -${100 + (i % 6 === 3 ? 14 : i % 3 ? 7 : 0)}%)` };
    }), { duration, easing: 'ease-in-out', delay: 250, fill: 'backwards' });
  }

  // "See how it works": a made-up season, one week at a time, then the start of the next one. Nothing is saved.
  const SAY = { 1: 'Week 1: everybody hit their number and moved up', 2: 'Week 2: miss your number and you stay put', 4: 'Week 4: the gap is growing', 7: 'Week 7: still time to catch up', 10: 'Week 10: first to the flag wins the season prize!', 11: 'Keep going: everyone who reaches the flag gets a medal' };
  const misses = (i) => (i * 3 + 1) % 4; // how many weeks each person misses in the practice season
  function play() {
    const real = { ...seen }, was = season;
    let week = 0, timer;
    demo = { faces: {}, stop() { clearTimeout(timer); demo = null; season = was; Object.assign(seen, real); msg = ''; } };
    season = 0;
    people.forEach((k) => { seen[k] = 0; });
    msg = 'Pretend it’s January. Here’s how a season goes…';
    const next = () => {
      week++;
      if (week === 13) { demo.stop(); msg = 'Now it’s your turn!'; return render(); }
      const from = { ...seen };
      demo.faces = {};
      if (week === 12) { season = 1; demo.medal = true; people.forEach((k) => { seen[k] = 0; }); msg = 'In spring, everyone starts a brand-new climb'; }
      else {
        people.forEach((k, i) => {
          if (seen[k] >= STEPS) return;
          const miss = [2, 4, 6].slice(0, misses(i)).includes(week);
          if (!miss) seen[k]++;
          demo.faces[k] = miss ? 't' : 'g';
        });
        msg = SAY[week] || `Week ${week}`;
      }
      render();
      people.forEach((k) => hop(k, from[k], 900));
      timer = setTimeout(next, SAY[week] || week === 12 ? 3000 : 1500);
    };
    render();
    timer = setTimeout(next, 2000);
  }

  const counted = (g) => {
    const sun = sunday(today), start = raceStart(g), { per: n, ticks, hit } = count(g, sun), yest = addDays(today, -1);
    const box = (d, on) => `<button data-tick="${d}" data-id="${esc(g.id)}" aria-pressed="${on}" aria-label="${nice(d)}"><small>${d === today ? 'Today' : 'Yesterday'}</small>${on ? '✓' : ''}</button>`;
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = addDays(sun, i), on = ticks.includes(i);
      return d === today || d === yest ? box(d, on) : `<span class="${on ? 'on' : d < today ? 'past' : ''}"><small>${'SMTWTFS'[i]}</small>${on ? '✓' : ''}</span>`;
    }).join('');
    return `<article class="gl-goal"><h2>${esc(g.text)}</h2><p class="gl-q">Proof: ${esc(PROOF[g.text] || 'Mom or Dad saw it')}</p>
      ${today < start ? `<p class="gl-q">${n} ${n === 1 ? 'day' : 'days'} a week, starting ${nice(start)}</p>` : `<p class="gl-score"><b>${hit ? 'You hit it!' : `${ticks.length} of ${n}`}</b> ${hit ? `${ticks.length} this week` : `${n === 1 ? 'day' : 'days'} this week`}</p>
      <div class="gl-week">${dow(today) === 0 && yest >= start ? box(yest, count(g, addDays(sun, -7)).ticks.includes(6)) : ''}${week}</div>`}
      <div class="gl-foot"><button data-edit="${esc(g.id)}">Change it</button><button data-drop="${esc(g.id)}">Take it off</button></div></article>`;
  };
  const goal = (g) => {
    if (g.days) return counted(g);
    const start = firstCheck(g.date), now = thisWeek(g, today)?.slice(11);
    return `<article class="gl-goal"><h2>${esc(g.text)}</h2>
      ${today < start ? `<p class="gl-q">First check-in: ${nice(start)}</p>` : `<p class="gl-q">${esc(QUESTIONS[g.text] || 'How did it go this week?')}</p>
        <div class="gl-faces">${Object.entries(FACES).map(([k, [code, word]]) => `<button data-face="${k}" data-id="${esc(g.id)}" aria-pressed="${now === k}" class="${fresh === g.id && now === k ? 'pop' : ''}">${img(code)}${word}</button>`).join('')}</div>`}
      ${now === 't' ? `<p class="gl-tip">${TIPS[g.log.length % TIPS.length]}</p>` : ''}
      <div class="gl-foot">${g.log?.length ? `<span class="gl-past">${past(g)}</span>` : ''}<button data-edit="${esc(g.id)}">${now === 't' ? 'Make it easier' : 'Give it a number'}</button><button data-drop="${esc(g.id)}">Take it off</button></div>
    </article>`;
  };

  const form = () => {
    const sets = ideas();
    return `<form class="gl-form"><label for="glText">${edit ? 'Change your resolution' : `In ${y}, I want to…`}</label>
        <div><input class="in" id="glText" maxlength="100" autocomplete="off" enterkeyhint="done" value="${esc(draft)}"><button class="btn">Save</button></div>
        <fieldset class="gl-per"><legend>How many days a week?</legend>${[1, 2, 3, 4, 5, 6, 7, 0].map((n) => `<button type="button" data-per="${n}" aria-pressed="${n === per}">${n || 'Just ask Sundays'}</button>`).join('')}</fieldset></form>
      <h2 class="gl-stuck">Need an idea? Tap one, then change it however you like.</h2>
      <div class="gl-cats">${Object.keys(sets).map((c) => `<button data-cat="${esc(c)}" aria-pressed="${c === cat}">${pic(ART[c])}${esc(c)}</button>`).join('')}</div>
      <div class="gl-ideas">${sets[cat].map(([t, q, n]) => `<button data-idea="${esc(t)}" aria-pressed="${t === draft}"><b>${esc(t)}</b><small>${n ? `${n} ${n === 1 ? 'day' : 'days'} a week. Proof: ${esc(q)}` : `Sunday question: ${esc(q)}`}</small></button>`).join('')}</div>`;
  };

  function render() {
    const gs = who ? mine(who) : [], choosing = who && (picking || !buddy(who)), writing = who && !choosing && (adding || edit || !gs.length);
    if (writing && !ideas()[cat]) cat = Object.keys(ideas())[0];
    const moved = who && steps(who) > seen[who] && !gs.some((g) => checkDue(g, today));
    const top = `<header>
        ${who ? `<button class="gl-btn" data-back>${(writing && gs.length) || (choosing && buddy(who)) ? 'Back' : 'Everyone'}</button><h1>${esc(who)}</h1>` : staking ? '<button class="gl-btn" data-back>Everyone</button><h1>What we’re playing for</h1>' : `<h1>${y} resolutions</h1>`}
        ${who || staking ? '' : `<button class="gl-btn" data-demo>${demo ? 'Stop' : 'See how it works'}</button>`}
        <div class="gl-msg" role="status">${msg ? `<span>${esc(msg)}</span>` : ''}${gone ? '<button data-undo>Undo</button>' : ''}</div>
        <button class="gl-btn" data-close>Done</button></header>`;
    const goals = () => `<div class="gl-goals">${gs.map(goal).join('')}</div>
      ${moved ? `<button class="btn gl-climb" data-climb>Watch your ${esc(BUDDIES[buddy(who)].toLowerCase().replace('t. rex', 'T. rex'))} climb!</button>` : gs.length < MAX ? '<button class="btn gl-add" data-add>Add another</button>' : ''}`;
    el.innerHTML = `<div class="gl ${who || staking ? '' : 'map'}">${top}
      ${staking ? `<div class="gl-body">${stakesPage()}</div>` : !who ? board() : choosing ? `<div class="gl-body">${chooser()}</div>` : `<div class="gl-body gl-page"><aside>${pic(buddy(who), 'gl-big', BUDDIES[buddy(who)])}<p>${steps(who) >= STEPS ? 'You made it to the top!' : `${steps(who)} of ${STEPS} steps up the ${SEASONS[season]} trail`}</p><button data-swap>Change buddy</button></aside>
        <div>${writing ? form() : goals()}</div></div>`}</div>`;
    fresh = null;
    el.querySelectorAll('[data-stake-form]').forEach((f) => { f.onsubmit = (ev) => { ev.preventDefault(); setStake(f.dataset.stakeForm, f.querySelector('input').value.trim()); }; });
    const input = el.querySelector('#glText');
    if (input) {
      input.oninput = () => { draft = input.value; };
      el.querySelector('form').onsubmit = (ev) => { ev.preventDefault(); keep(); };
    }
  }
  // Shown right away; if the save fails, say so (the list goes back to what's really saved).
  const save = (p) => { render(); p.catch(() => { msg = 'That didn’t save. Check the Wi-Fi and try again.'; gone = null; if (!el.hidden) render(); }); };
  const leaveForm = () => { adding = false; picking = false; edit = null; draft = ''; per = 5; };
  function setStake(s, text) {
    const old = stake(s);
    msg = text ? 'Saved!' : old ? 'Taken off.' : 'Type a prize or tap one first.';
    if (!text && !old) return render();
    save(text ? api.put({ id: `stake-${s}`, list: 'goal', who: '', text, done: false, at: Date.now() }) : api.del(old.id));
  }
  function keep() {
    const text = draft.trim();
    if (!text) { msg = 'Type a resolution or tap an idea first.'; return render(); }
    const old = edit && api.items().find((g) => g.id === edit);
    const { days, ...rest } = old || { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), list: 'goal', who, done: false, date: today, log: [], at: Date.now() };
    const g = { ...rest, text, ...(per ? { days: [per] } : {}), ...(per && !days ? { date: today } : {}) }; // a number starts counting from now, not from weeks already done
    const locked = days && days[0] !== per && thisWeek(g, today);
    const p = api.put(g);
    msg = locked ? 'Changed! The new number starts Sunday.' : old && (days || !per) ? 'Changed!' : `Saved! ${per ? 'The race starts' : 'First check-in is'} ${(per ? raceStart(g) : firstCheck(today)) === today ? 'today' : nice(per ? raceStart(g) : firstCheck(today))}.`;
    leaveForm(); save(p);
  }

  el.onclick = (ev) => {
    ev.stopPropagation();
    const b = ev.target.closest('button'), d = b?.dataset;
    if (!b || (b.form && b.type === 'submit')) return;
    const playing = demo;
    if (playing) playing.stop(); // any tap ends the practice climb
    if ('close' in d) return close();
    if ('demo' in d) return playing ? render() : play();
    const g = api.items().find((x) => x.id === (d.id || d.edit || d.drop));
    const undo = gone;
    msg = ''; gone = null;
    if ('stakes' in d) staking = true;
    else if (staking && 'back' in d) staking = false;
    else if (d.stake) return setStake(d.stake, d.text);
    else if (d.per) per = +d.per;
    else if (d.who) who = d.who, seen[who] = Math.min(seen[who], steps(who));
    else if ('back' in d) { if (!((adding || edit) && mine(who).length) && !(picking && buddy(who))) { const k = who; who = null; leaveForm(); return walk(k); } leaveForm(); }
    else if ('swap' in d) picking = true;
    else if ('climb' in d) { const k = who; who = null; msg = steps(k) >= STEPS ? `${k} made it to the top!` : `Nice climbing, ${k}!`; return walk(k); }
    else if (d.buddy) {
      const had = buddyItem(who);
      picking = false; msg = `${BUDDIES[d.buddy]} is ready to climb!`;
      return save(api.put({ id: `buddy-${encodeURIComponent(who)}`, list: 'goal', done: false, ...had, who, text: d.buddy, at: Date.now() }));
    }
    else if ('add' in d) adding = true;
    else if (d.cat) cat = d.cat;
    else if (d.idea) { draft = d.idea; per = ideas()[cat].find((i) => i[0] === d.idea)[2] || 0; }
    else if ('undo' in d) return save(api.put(undo));
    else if (d.edit && g) { edit = g.id; draft = g.text; per = g.days ? g.days[0] : 5; }
    else if (d.drop && g) { gone = g; msg = 'Taken off.'; return save(api.del(g.id)); }
    else if (d.tick && g) {
      const sun = sunday(d.tick), { per: n, ticks, hit } = count(g, sun), day = dow(d.tick), on = ticks.includes(day) ? ticks.filter((x) => x !== day) : [...ticks, day].sort();
      if (!hit && on.length >= n) msg = `${who} hit it: ${on.length} of ${n}!`;
      return save(api.put({ ...g, log: [...(g.log || []).filter((x) => x !== inWeek(g, sun)), ...(on.length ? [`${sun}:${n}/${on.join('')}`] : [])] }));
    }
    else if (d.face && g) { // one check-in a week: tapping another face changes it
      const week = thisWeek(g, today);
      fresh = g.id;
      return save(api.put({ ...g, log: [...(g.log || []).filter((x) => x !== week), `${today}:${d.face}`] }));
    }
    render();
  };
  const close = () => { if (demo) demo.stop(); el.hidden = true; el.innerHTML = ''; el.onclick = null; onClose && onClose(); };
  Object.keys(BUDDIES).forEach((b) => { new Image().src = `trail/${b}.webp`; }); // ready before the picker opens
  render();
  el.hidden = false;
  return close;
}

// self-check: a week counts only when every number is hit, and a number added later doesn't undo earlier weeks
{
  const a = { date: '2026-12-29', days: [3], log: ['2027-01-03:3/024', '2027-01-10:3/01', '2027-01-17:2/01'] }, b = { date: '2027-01-17', days: [1], log: [] };
  if (climbed([a], 0) !== 2 || climbed([a, b], 0) !== 1 || raceStart(a) !== '2027-01-03' || raceStart(b) !== '2027-01-17' || raceStart({ date: '2027-01-01' }) !== '2027-01-03') console.error('goals: bad race');
}
// self-check: check-ins start on the first Sunday of the year, then a week after a later start
if (firstCheck('2026-12-29') !== '2027-01-03' || firstCheck('2027-01-03') !== '2027-01-10' || firstCheck('2027-02-09') !== '2027-02-14'
  || !checkDue({ date: '2026-12-29', log: ['2027-01-03:g'] }, '2027-01-10') || checkDue({ date: '2026-12-29', log: ['2027-01-03:g'] }, '2027-01-09')) console.error('goals: bad dates');
if (climbed([{ log: ['2027-01-03:t', '2027-01-05:g', '2027-01-10:g', '2027-04-04:g'] }, { log: ['2027-01-03:g'] }], 0) !== 2) console.error('goals: bad steps');
