// New Year's resolutions for the kitchen display. Everyone picks up to three (their own words, or an idea from the list),
// then every Sunday the chip on Today asks how each one is going: great, okay or tough.
// Everyone has an animal buddy on the trail map. Each week with a check-in (any face, tough ones too) moves it a step;
// ten steps reach the flag, and every season is a fresh climb. Art is in tv/trail/ (drawn with Gemini).
// Saved with the family's lists (list 'goal'), one item per resolution. `date` is the day it was made and `log` holds
// one check-in a week, like "2027-01-03:g". From Dec 26 the screen moves on to next year's resolutions.
import { addDays, dow } from '../lib/tz.js?v=53';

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
const STEPS = 10; // check-ins to the top; a season has 13 Sundays, so there's room to miss a few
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

// [resolution, the question asked at each check-in]
const KID_IDEAS = {
  Kindness: [
    ['Say one nice thing to a brother or sister every day', 'Who did you say something nice to this week?'],
    ['Sit with someone new at lunch once a week', 'Who did you sit with this week?'],
    ['Write a card to a grandparent every month', 'Who is your next card for?'],
    ['Say sorry first', 'Did you get to say sorry first this week?'],
    ['Hold the door or help carry something every day', 'Who did you help this week?'],
    ['Let someone else go first', 'When did you let someone go first?'],
    ['Share something without being asked', 'What did you share?'],
    ['Say thank you to my teachers and coaches', 'Who did you thank this week?'],
  ],
  Faith: [
    ['Pray for one person every night', 'Who did you pray for this week?'],
    ['Learn one Bible verse a month', 'Can you say your verse?'],
    ['Pick a question to ask at family devotions', 'What did you ask this week?'],
    ['Say one thing I’m thankful for at dinner', 'What are you most thankful for this week?'],
    ['Read a Bible story three nights a week', 'Which story was your favorite?'],
    ['Lead the prayer at dinner once a week', 'What did you pray about?'],
    ['Tell someone what I learned at church', 'What did you learn on Sunday?'],
    ['Learn a new hymn or worship song', 'Can you sing us a little?'],
  ],
  'Sports & moving': [
    ['Practice my sport 10 minutes a day', 'Which days did you practice?'],
    ['Play outside every day', 'What was the best thing you did outside?'],
    ['Learn a new skill or trick', 'Can you show us how it’s coming?'],
    ['Cheer for a teammate at every game', 'Who did you cheer for?'],
    ['Stretch before bed', 'How many nights did you stretch?'],
    ['Play catch or shoot hoops with someone each week', 'Who did you play with?'],
    ['Run, bike or swim every week', 'How far did you go?'],
    ['Listen to my coach the first time', 'What did your coach teach you?'],
  ],
  'Reading & school': [
    ['Read 15 minutes a day', 'What are you reading right now?'],
    ['Finish one book a month', 'What page are you on?'],
    ['Pack my backpack the night before', 'How many nights did you pack it?'],
    ['Ask for help when I’m stuck', 'What did you get help with?'],
    ['Read out loud to someone every week', 'What did you read, and to who?'],
    ['Do homework before screens', 'How many days did you do it?'],
    ['Learn one new word a week', 'What’s your new word?'],
    ['Practice math facts five minutes a day', 'Which ones are getting easier?'],
  ],
  'Helping at home': [
    ['Make my bed every morning', 'How many mornings did you make it?'],
    ['Do my chores without being asked', 'Which chore did you do before anyone asked?'],
    ['Play with the dogs every day', 'What did you play with the dogs?'],
    ['Help cook dinner once a week', 'What did you help make?'],
    ['Put my shoes and backpack away every day', 'How many days did you remember?'],
    ['Clear my plate after every meal', 'Did you remember most nights?'],
    ['Pick up my room before bed', 'How’s your floor looking?'],
    ['Do one secret chore for someone each week', 'Who got a secret chore?'],
  ],
  'Something new': [
    ['Try one new food a month', 'What did you try? Thumbs up or down?'],
    ['Draw or build something every week', 'What did you make?'],
    ['Learn to cook one meal by myself', 'What step can you do now?'],
    ['Save some of my money', 'What are you saving for?'],
    ['Learn to play a song', 'Can you play some of it for us?'],
    ['Learn a magic trick or a joke every month', 'Can we see it, or hear it?'],
    ['Grow a plant', 'How tall is it now?'],
    ['Try something that makes me a little nervous', 'What brave thing did you do?'],
  ],
};
const GROWNUP_IDEAS = {
  Family: [
    ['One-on-one time with each kid every month', 'Whose turn is next?'],
    ['Date night twice a month', 'When is the next one?'],
    ['Phones away at dinner', 'How many dinners this week?'],
    ['Call or visit my parents every week', 'When did you last talk?'],
    ['Family game night once a week', 'What did you play, and who won?'],
    ['Take a family photo every month', 'Did you get this month’s photo?'],
    ['Read to the kids three nights a week', 'What are you reading together?'],
    ['Plan one family adventure every season', 'What’s the next adventure?'],
  ],
  Faith: [
    ['Read the Bible 10 minutes a day', 'What stood out this week?'],
    ['Family devotions five nights a week', 'How many nights this week?'],
    ['Pray together before bed', 'How many nights this week?'],
    ['Serve somewhere once a month', 'Where are you serving next?'],
    ['Memorize one Bible verse a month', 'Can you say this month’s verse?'],
    ['Pray for each kid by name every day', 'What are you praying for them?'],
    ['Write down three thanks every week', 'What made this week’s list?'],
    ['Join a Bible study', 'How was it this week?'],
  ],
  Health: [
    ['Work out three times a week', 'How many workouts this week?'],
    ['Take a walk every day', 'How many walks this week?'],
    ['In bed by 10:30', 'How many nights did you make it?'],
    ['Drink water before coffee', 'How many mornings this week?'],
    ['Stretch 10 minutes a day', 'How many days this week?'],
    ['Eat a vegetable at lunch and dinner', 'How did it go this week?'],
    ['Phone out of the bedroom at night', 'How many nights this week?'],
    ['Get outside for lunch once a week', 'Where did you go?'],
  ],
  'Home & work': [
    ['Finish one house project a month', 'What’s this month’s project?'],
    ['Look at the budget together every month', 'When is the next look?'],
    ['Done with work by dinner', 'How many nights this week?'],
    ['Clear out one closet a month', 'Which one is next?'],
    ['Plan the week together every Sunday', 'Did you get to plan this week?'],
    ['Ten-minute pickup every night', 'How many nights this week?'],
    ['Cook one new recipe a month', 'What did you make? Keep it or skip it?'],
    ['Hand off or say no to one thing a month', 'What did you take off your plate?'],
  ],
  'Just for me': [
    ['Read one book a month', 'What are you reading?'],
    ['See a friend every other week', 'Who are you seeing next?'],
    ['Learn something new', 'What did you learn this week?'],
    ['Half an hour a week on a hobby', 'What did you do with it?'],
    ['Write in a journal once a week', 'Did you get a page in?'],
    ['Practice an instrument three times a week', 'What are you working on?'],
    ['Take one quiet hour a week', 'When did you take it?'],
    ['Send one encouraging note a week', 'Who got a note?'],
  ],
};
const QUESTIONS = Object.fromEntries([KID_IDEAS, GROWNUP_IDEAS].flatMap((x) => Object.values(x).flat()));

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
const thisWeek = (g, today) => (g.log || []).find((x) => x.slice(0, 10) >= addDays(today, -dow(today)));
export const checkDue = (g, today) => today >= firstCheck(g.date) && !thisWeek(g, today);
const goalsOf = (items, today) => items.filter((i) => i.list === 'goal' && i.date && goalYear(i.date) === goalYear(today)).sort((a, b) => a.at - b.at);

const quarter = (d) => Math.floor((+d.slice(5, 7) - 1) / 3);
/** Steps up the trail in a season (0–3): the number of weeks with at least one check-in. */
export function climbed(goals, season) {
  const days = goals.flatMap((g) => g.log || []).map((x) => x.slice(0, 10)).filter((d) => quarter(d) === season);
  return Math.min(STEPS, new Set(days.map((d) => addDays(d, -dow(d)))).size);
}

/** The chip on the Today column. */
export function goalChip(items, today) {
  const goals = goalsOf(items, today), due = goals.filter((g) => checkDue(g, today)).length, y = goalYear(today);
  return `<button class="banner glchip ${due || !goals.length ? 'due' : ''}" data-goals>${img('1f3af')}${!goals.length ? `Make your ${y} resolutions` : due ? `Resolution check-in: ${due} to go` : `${y} resolutions`}</button>`;
}

/** Full screen. `api` = { items(), put(item), del(id) }; put and del save right away and reject if the save fails. */
export function showGoals(el, today, kids, color, api, onClose) {
  const people = [...kids, 'Mom', 'Dad'], y = goalYear(today);
  let who = null, adding = false, picking = false, edit = null, draft = '', cat = '', msg = '', gone = null, fresh = null, demo = null;
  let season = goalYear(today) > +today.slice(0, 4) ? 0 : quarter(today); // Dec 26–31 waits at the bottom of January's trail
  const ideas = () => (kids.includes(who) ? KID_IDEAS : GROWNUP_IDEAS);
  const mine = (k) => goalsOf(api.items(), today).filter((g) => g.who === k);
  const buddyItem = (k) => api.items().find((i) => i.list === 'goal' && !i.date && i.who === k);
  const buddy = (k) => { const b = buddyItem(k)?.text; return BUDDIES[b] ? b : demo ? LINEUP[people.indexOf(k) % LINEUP.length] : ''; };
  const steps = (k) => climbed(mine(k), season);
  const seen = Object.fromEntries(people.map((k) => [k, steps(k)])); // where each buddy was last shown, so a new step can be walked
  const dot = (k) => `<span class="gl-dot" style="background:${esc(kids.includes(k) ? color(k) : '#475569')}">${esc(k[0])}</span>`;
  const past = (g) => (g.log || []).slice(-8).map((x) => { const f = FACES[x.slice(11)]; return f ? `<img src="../emoji/${f[0]}.svg" alt="${f[1]}">` : ''; }).join('');

  // Buddies on the same step stand side by side; the ones farther up are smaller.
  const place = (k) => {
    const n = seen[k], same = people.filter((x) => buddy(x) && seen[x] === n), i = same.indexOf(k), size = 1 - 0.045 * n;
    const [x, y] = spot(n), wide = (n === STEPS ? 4.6 : 6) * size, off = (i - (same.length - 1) / 2) * wide;
    const shift = Math.max(0, 5 - (x - ((same.length - 1) / 2) * wide)); // keep a crowd at the start on the picture
    return { x: x + off + shift, y: y + (i % 2 ? 1.4 : 0), dx: off + shift, size };
  };
  const board = () => `<div class="gl-map"><div class="gl-scene">${pic(SEASONS[season], 'gl-bg')}${pic('flag', 'gl-flag')}
      ${people.filter(buddy).map((k) => { const p = place(k); return `<button class="gl-hiker" data-who="${esc(k)}" data-hiker="${esc(k)}" aria-label="${esc(k)}, ${seen[k]} of ${STEPS} steps" style="left:${p.x}%;top:${p.y}%;--s:${p.size};z-index:${Math.round(p.y * 10)}">${pic(buddy(k))}${demo?.faces[k] && seen[k] < STEPS ? `<span class="gl-bub">${img(FACES[demo.faces[k]][0])}</span>` : ''}</button>`; }).join('')}
    </div></div>
    <div class="gl-people">${people.map((k) => {
    const gs = mine(k), due = demo ? 0 : gs.filter((g) => checkDue(g, today)).length, tops = demo ? +(demo.medal || seen[k] >= STEPS) : SEASONS.filter((_, q) => climbed(gs, q) >= STEPS).length;
    return `<button class="gl-person ${due ? 'due' : ''}" data-who="${esc(k)}">${buddy(k) ? pic(buddy(k)) : dot(k)}
      <span><b>${esc(k)}${tops ? `<span class="gl-tops" aria-label="${tops} summits">${pic('medal').repeat(tops)}</span>` : ''}</b><small>${demo && seen[k] < STEPS ? `${seen[k]} of ${STEPS} steps` : !buddy(k) ? 'Pick a buddy' : !gs.length && !demo ? 'Pick a goal' : due ? 'Check in!' : seen[k] >= STEPS ? 'At the top!' : `${seen[k]} of ${STEPS} steps`}</small></span></button>`;
  }).join('')}</div>`;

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
  const SAY = { 1: 'Week 1: everybody checks in and takes a step', 2: 'Week 2: tough weeks move you up too', 4: 'Week 4: miss one? You just wait there', 5: 'Week 5: right back at it', 10: 'Week 10: ten check-ins reaches the flag!', 11: 'Week 11: everybody made it. Medals for all!' };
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
          if ((week === 4 && i % 3 === 1) || (week === 7 && i % 3 === 2) || seen[k] >= STEPS) return; // a few missed weeks
          seen[k]++; demo.faces[k] = week === 2 && i % 2 ? 't' : 'ggo'[(week + i) % 3];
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

  const goal = (g) => {
    const start = firstCheck(g.date), now = thisWeek(g, today)?.slice(11);
    return `<article class="gl-goal"><h2>${esc(g.text)}</h2>
      ${today < start ? `<p class="gl-q">First check-in: ${nice(start)}</p>` : `<p class="gl-q">${esc(QUESTIONS[g.text] || 'How did it go this week?')}</p>
        <div class="gl-faces">${Object.entries(FACES).map(([k, [code, word]]) => `<button data-face="${k}" data-id="${esc(g.id)}" aria-pressed="${now === k}" class="${fresh === g.id && now === k ? 'pop' : ''}">${img(code)}${word}</button>`).join('')}</div>`}
      ${now === 't' ? `<p class="gl-tip">${TIPS[g.log.length % TIPS.length]}</p>` : ''}
      <div class="gl-foot">${g.log?.length ? `<span class="gl-past">${past(g)}</span>` : ''}<button data-edit="${esc(g.id)}">${now === 't' ? 'Make it easier' : 'Change it'}</button><button data-drop="${esc(g.id)}">Take it off</button></div>
    </article>`;
  };

  const form = () => {
    const sets = ideas();
    return `<form class="gl-form"><label for="glText">${edit ? 'Change your resolution' : `In ${y}, I want to…`}</label>
        <div><input class="in" id="glText" maxlength="100" autocomplete="off" enterkeyhint="done" value="${esc(draft)}"><button class="btn">Save</button></div></form>
      <h2 class="gl-stuck">Need an idea? Tap one, then change it however you like.</h2>
      <div class="gl-cats">${Object.keys(sets).map((c) => `<button data-cat="${esc(c)}" aria-pressed="${c === cat}">${pic(ART[c])}${esc(c)}</button>`).join('')}</div>
      <div class="gl-ideas">${sets[cat].map(([t, q]) => `<button data-idea="${esc(t)}" aria-pressed="${t === draft}"><b>${esc(t)}</b><small>Check-in: ${esc(q)}</small></button>`).join('')}</div>`;
  };

  function render() {
    const gs = who ? mine(who) : [], choosing = who && (picking || !buddy(who)), writing = who && !choosing && (adding || edit || !gs.length);
    if (writing && !ideas()[cat]) cat = Object.keys(ideas())[0];
    const moved = who && steps(who) > seen[who] && !gs.some((g) => checkDue(g, today));
    const top = `<header>
        ${who ? `<button class="gl-btn" data-back>${(writing && gs.length) || (choosing && buddy(who)) ? 'Back' : 'Everyone'}</button><h1>${esc(who)}</h1>` : `<h1>${y} resolutions</h1>`}
        ${who ? '' : `<button class="gl-btn" data-demo>${demo ? 'Stop' : 'See how it works'}</button>`}
        <div class="gl-msg" role="status">${msg ? `<span>${esc(msg)}</span>` : ''}${gone ? '<button data-undo>Undo</button>' : ''}</div>
        <button class="gl-btn" data-close>Done</button></header>`;
    const goals = () => `<div class="gl-goals">${gs.map(goal).join('')}</div>
      ${moved ? `<button class="btn gl-climb" data-climb>Watch your ${esc(BUDDIES[buddy(who)].toLowerCase().replace('t. rex', 'T. rex'))} climb!</button>` : gs.length < MAX ? '<button class="btn gl-add" data-add>Add another</button>' : ''}`;
    el.innerHTML = `<div class="gl ${who ? '' : 'map'}">${top}
      ${!who ? board() : choosing ? `<div class="gl-body">${chooser()}</div>` : `<div class="gl-body gl-page"><aside>${pic(buddy(who), 'gl-big', BUDDIES[buddy(who)])}<p>${steps(who) >= STEPS ? 'You made it to the top!' : `${steps(who)} of ${STEPS} steps up the ${SEASONS[season]} trail`}</p><button data-swap>Change buddy</button></aside>
        <div>${writing ? form() : goals()}</div></div>`}</div>`;
    fresh = null;
    const input = el.querySelector('#glText');
    if (input) {
      input.oninput = () => { draft = input.value; };
      el.querySelector('form').onsubmit = (ev) => { ev.preventDefault(); keep(); };
    }
  }
  // Shown right away; if the save fails, say so (the list goes back to what's really saved).
  const save = (p) => { render(); p.catch(() => { msg = 'That didn’t save. Check the Wi-Fi and try again.'; gone = null; if (!el.hidden) render(); }); };
  const leaveForm = () => { adding = false; picking = false; edit = null; draft = ''; };
  function keep() {
    const text = draft.trim();
    if (!text) { msg = 'Type a resolution or tap an idea first.'; return render(); }
    const old = edit && api.items().find((g) => g.id === edit);
    const p = api.put(old ? { ...old, text } : { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), list: 'goal', who, text, done: false, date: today, log: [], at: Date.now() });
    msg = old ? 'Changed!' : `Saved! First check-in is ${nice(firstCheck(today))}.`;
    leaveForm(); save(p);
  }

  el.onclick = (ev) => {
    ev.stopPropagation();
    const b = ev.target.closest('button'), d = b?.dataset;
    if (!b || b.closest('form')) return;
    const playing = demo;
    if (playing) playing.stop(); // any tap ends the practice climb
    if ('close' in d) return close();
    if ('demo' in d) return playing ? render() : play();
    const g = api.items().find((x) => x.id === (d.id || d.edit || d.drop));
    const undo = gone;
    msg = ''; gone = null;
    if (d.who) who = d.who, seen[who] = Math.min(seen[who], steps(who));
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
    else if (d.idea) draft = d.idea;
    else if ('undo' in d) return save(api.put(undo));
    else if (d.edit && g) { edit = g.id; draft = g.text; }
    else if (d.drop && g) { gone = g; msg = 'Taken off.'; return save(api.del(g.id)); }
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

// self-check: check-ins start on the first Sunday of the year, then a week after a later start
if (firstCheck('2026-12-29') !== '2027-01-03' || firstCheck('2027-01-03') !== '2027-01-10' || firstCheck('2027-02-09') !== '2027-02-14'
  || !checkDue({ date: '2026-12-29', log: ['2027-01-03:g'] }, '2027-01-10') || checkDue({ date: '2026-12-29', log: ['2027-01-03:g'] }, '2027-01-09')) console.error('goals: bad dates');
if (climbed([{ log: ['2027-01-03:t', '2027-01-05:g', '2027-01-10:g', '2027-04-04:g'] }, { log: ['2027-01-03:g'] }], 0) !== 2) console.error('goals: bad steps');
