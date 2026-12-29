// New Year's resolutions for the kitchen display. Everyone picks up to three (their own words, or an idea from the list),
// then every Sunday the chip on Today asks how each one is going: great, okay or tough.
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
// [resolution, the question asked at each check-in]
const KID_IDEAS = {
  Kindness: [
    ['Say one nice thing to a brother or sister every day', 'Who did you say something nice to this week?'],
    ['Sit with someone new at lunch once a week', 'Who did you sit with this week?'],
    ['Write a card to a grandparent every month', 'Who is your next card for?'],
    ['Say sorry first', 'Did you get to say sorry first this week?'],
  ],
  Faith: [
    ['Pray for one person every night', 'Who did you pray for this week?'],
    ['Learn one Bible verse a month', 'Can you say your verse?'],
    ['Pick a question to ask at family devotions', 'What did you ask this week?'],
    ['Say one thing I’m thankful for at dinner', 'What are you most thankful for this week?'],
  ],
  'Sports & moving': [
    ['Practice my sport 10 minutes a day', 'Which days did you practice?'],
    ['Play outside every day', 'What was the best thing you did outside?'],
    ['Learn a new skill or trick', 'Can you show us how it’s coming?'],
    ['Cheer for a teammate at every game', 'Who did you cheer for?'],
  ],
  'Reading & school': [
    ['Read 15 minutes a day', 'What are you reading right now?'],
    ['Finish one book a month', 'What page are you on?'],
    ['Pack my backpack the night before', 'How many nights did you pack it?'],
    ['Ask for help when I’m stuck', 'What did you get help with?'],
  ],
  'Helping at home': [
    ['Make my bed every morning', 'How many mornings did you make it?'],
    ['Do my chores without being asked', 'Which chore did you do before anyone asked?'],
    ['Play with the dogs every day', 'What did you play with the dogs?'],
    ['Help cook dinner once a week', 'What did you help make?'],
  ],
  'Something new': [
    ['Try one new food a month', 'What did you try? Thumbs up or down?'],
    ['Draw or build something every week', 'What did you make?'],
    ['Learn to cook one meal by myself', 'What step can you do now?'],
    ['Save some of my money', 'What are you saving for?'],
  ],
};
const GROWNUP_IDEAS = {
  Family: [
    ['One-on-one time with each kid every month', 'Whose turn is next?'],
    ['Date night twice a month', 'When is the next one?'],
    ['Phones away at dinner', 'How many dinners this week?'],
    ['Call or visit my parents every week', 'When did you last talk?'],
  ],
  Faith: [
    ['Read the Bible 10 minutes a day', 'What stood out this week?'],
    ['Family devotions five nights a week', 'How many nights this week?'],
    ['Pray together before bed', 'How many nights this week?'],
    ['Serve somewhere once a month', 'Where are you serving next?'],
  ],
  Health: [
    ['Work out three times a week', 'How many workouts this week?'],
    ['Take a walk every day', 'How many walks this week?'],
    ['In bed by 10:30', 'How many nights did you make it?'],
    ['Drink water before coffee', 'How many mornings this week?'],
  ],
  'Home & work': [
    ['Finish one house project a month', 'What’s this month’s project?'],
    ['Look at the budget together every month', 'When is the next look?'],
    ['Done with work by dinner', 'How many nights this week?'],
    ['Clear out one closet a month', 'Which one is next?'],
  ],
  'Just for me': [
    ['Read one book a month', 'What are you reading?'],
    ['See a friend every other week', 'Who are you seeing next?'],
    ['Learn something new', 'What did you learn this week?'],
    ['Half an hour a week on a hobby', 'What did you do with it?'],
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

/** The chip on the Today column. */
export function goalChip(items, today) {
  const goals = goalsOf(items, today), due = goals.filter((g) => checkDue(g, today)).length, y = goalYear(today);
  return `<button class="banner glchip ${due || !goals.length ? 'due' : ''}" data-goals>${img('1f3af')}${!goals.length ? `Make your ${y} resolutions` : due ? `Resolution check-in: ${due} to go` : `${y} resolutions`}</button>`;
}

/** Full screen. `api` = { items(), put(item), del(id) }; put and del save right away and reject if the save fails. */
export function showGoals(el, today, kids, color, api, onClose) {
  const people = [...kids, 'Mom', 'Dad'], y = goalYear(today);
  let who = null, adding = false, edit = null, draft = '', cat = '', msg = '', gone = null, fresh = null;
  const ideas = () => (kids.includes(who) ? KID_IDEAS : GROWNUP_IDEAS);
  const mine = (k) => goalsOf(api.items(), today).filter((g) => g.who === k);
  const dot = (k) => `<span class="gl-dot" style="background:${esc(kids.includes(k) ? color(k) : '#475569')}">${esc(k[0])}</span>`;
  const past = (g) => (g.log || []).slice(-8).map((x) => { const f = FACES[x.slice(11)]; return f ? `<img src="../emoji/${f[0]}.svg" alt="${f[1]}">` : ''; }).join('');

  const board = () => `<div class="gl-people">${people.map((k) => {
    const gs = mine(k), due = gs.filter((g) => checkDue(g, today)).length;
    return `<button class="gl-person" data-who="${esc(k)}"><span class="gl-name">${dot(k)}${esc(k)}</span>
      ${gs.length ? `<span class="gl-lines">${gs.map((g) => `<span>${esc(g.text)}</span>`).join('')}</span>` : '<span class="gl-none">No resolution yet</span>'}
      <span class="gl-do ${due ? 'due' : ''}">${due ? 'Check in' : gs.length ? 'Open' : 'Pick one'}</span></button>`;
  }).join('')}</div>`;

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
      <div class="gl-cats">${Object.keys(sets).map((c) => `<button data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join('')}</div>
      <div class="gl-ideas">${sets[cat].map(([t, q]) => `<button data-idea="${esc(t)}" aria-pressed="${t === draft}"><b>${esc(t)}</b><small>Check-in: ${esc(q)}</small></button>`).join('')}</div>`;
  };

  function render() {
    const gs = who ? mine(who) : [], picking = who && (adding || edit || !gs.length);
    if (picking && !ideas()[cat]) cat = Object.keys(ideas())[0];
    el.innerHTML = `<div class="gl"><header>
        ${who ? `<button class="gl-btn" data-back>${picking && gs.length ? 'Back' : 'Everyone'}</button><h1>${dot(who)}${esc(who)}</h1>` : `<h1>${y} resolutions</h1><p>Check-ins are every Sunday</p>`}
        <div class="gl-msg" role="status">${msg ? `<span>${esc(msg)}</span>` : ''}${gone ? '<button data-undo>Undo</button>' : ''}</div>
        <button class="gl-btn" data-close>Done</button></header>
      <div class="gl-body">${!who ? board() : picking ? form() : `<div class="gl-goals">${gs.map(goal).join('')}</div>${gs.length < MAX ? '<button class="btn gl-add" data-add>Add another</button>' : ''}`}</div></div>`;
    fresh = null;
    const input = el.querySelector('#glText');
    if (input) {
      input.oninput = () => { draft = input.value; };
      el.querySelector('form').onsubmit = (ev) => { ev.preventDefault(); keep(); };
    }
  }
  // Shown right away; if the save fails, say so (the list goes back to what's really saved).
  const save = (p) => { render(); p.catch(() => { msg = 'That didn’t save. Check the Wi-Fi and try again.'; gone = null; if (!el.hidden) render(); }); };
  const leaveForm = () => { adding = false; edit = null; draft = ''; };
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
    if ('close' in d) return close();
    const g = api.items().find((x) => x.id === (d.id || d.edit || d.drop));
    const undo = gone;
    msg = ''; gone = null;
    if (d.who) who = d.who;
    else if ('back' in d) { if (!((adding || edit) && mine(who).length)) who = null; leaveForm(); }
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
  const close = () => { el.hidden = true; el.innerHTML = ''; el.onclick = null; onClose && onClose(); };
  render();
  el.hidden = false;
  return close;
}

// self-check: check-ins start on the first Sunday of the year, then a week after a later start
if (firstCheck('2026-12-29') !== '2027-01-03' || firstCheck('2027-01-03') !== '2027-01-10' || firstCheck('2027-02-09') !== '2027-02-14'
  || !checkDue({ date: '2026-12-29', log: ['2027-01-03:g'] }, '2027-01-10') || checkDue({ date: '2026-12-29', log: ['2027-01-03:g'] }, '2027-01-09')) console.error('goals: bad dates');
