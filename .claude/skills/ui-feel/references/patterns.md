# UI Feel — code patterns

Vanilla CSS/JS, copy-ready. Assumes the motion tokens from SKILL.md are in `:root`. Each section matches a pattern number in SKILL.md.

Contents: 0 Press states · 1 Pulse · 2 Expand · 3 Icon crossfade · 4 Rubber band · 5 Mask reveal · 6 Stage focus · 7 Hit areas · 9 Optimistic UI + skeleton · 10 Origin-aware · Haptics and sound · Empty, loading and error states · Forms · Undo · Gestures · Game feel · Dark mode · Reduced motion

## 0. Press states (do this everywhere first)

```css
button, .tap{
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform var(--dur-tap) var(--ease-out), filter var(--dur-tap) var(--ease-out);
}
button:active, .tap:active{ transform: scale(.96); filter: brightness(.92); }
@media (hover:hover){ button:hover{ filter: brightness(1.05); } }
```
```js
// iOS Safari only applies :active if something listens for touchstart
document.addEventListener('touchstart', () => {}, { passive: true });
```

## 1. Pulse to confirm

```css
@keyframes pulse{ 0%{transform:scale(1)} 40%{transform:scale(1.12)} 100%{transform:scale(1)} }
.pulse{ animation: pulse var(--dur-micro) var(--ease-spring); }
```
```js
function pulse(el){
  el.classList.remove('pulse'); void el.offsetWidth; // restart if already running
  el.classList.add('pulse');
  el.addEventListener('animationend', () => el.classList.remove('pulse'), { once: true });
}
// call after success: save().then(() => pulse(btn))
```

## 2. Expand the same element

```js
// card and detail share a view-transition-name while the transition runs
function openDetail(card, render){
  const go = () => { render(); };            // swap the DOM to the detail view
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
  card.style.viewTransitionName = 'hero';
  const t = document.startViewTransition(() => {
    card.style.viewTransitionName = '';
    go();
    document.querySelector('.detail-hero').style.viewTransitionName = 'hero';
  });
  t.finished.finally(() => {
    const d = document.querySelector('.detail-hero'); if (d) d.style.viewTransitionName = '';
  });
}
```
```css
::view-transition-group(hero){ animation-duration: var(--dur-move); animation-timing-function: var(--ease-out); }
```
FLIP fallback (when View Transitions aren't available and the element stays in the DOM):
```js
function flip(el, change){
  const a = el.getBoundingClientRect(); change(); const b = el.getBoundingClientRect();
  el.animate([
    { transform: `translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})` },
    { transform: 'none' }
  ], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
```
Set `transform-origin: top left` on the element for FLIP.

## 3. Crossfade icons with blur

```html
<button class="swap" data-on="false" aria-pressed="false" aria-label="Play">
  <span class="ic a">▶</span><span class="ic b">❚❚</span>
</button>
```
```css
.swap{ display:grid; place-items:center; }
.swap .ic{ grid-area:1/1; transition: opacity var(--dur-micro) var(--ease-out), filter var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out); }
.swap .b, .swap[data-on="true"] .a{ opacity:0; filter:blur(4px); transform:scale(.6); }
.swap[data-on="true"] .b{ opacity:1; filter:none; transform:none; }
```
```js
btn.onclick = () => { const on = btn.dataset.on !== 'true'; btn.dataset.on = on; btn.setAttribute('aria-pressed', on); };
```

## 4. Rubber band past the edge

```js
// limit = how far it may visually travel past the edge (px)
const rubber = (over, limit = 120) => limit * (1 - 1 / (over / limit * 0.55 + 1));

// example: a bottom sheet dragged down past its open position
let y0 = 0, dy = 0;
sheet.addEventListener('pointerdown', e => { y0 = e.clientY; sheet.style.transition = 'none'; sheet.setPointerCapture(e.pointerId); });
sheet.addEventListener('pointermove', e => {
  if (!sheet.hasPointerCapture(e.pointerId)) return;
  dy = e.clientY - y0;
  const y = dy > 0 ? dy : -rubber(-dy);          // free downward (to close), resisted upward
  sheet.style.transform = `translateY(${y}px)`;
});
sheet.addEventListener('pointerup', () => {
  sheet.style.transition = 'transform var(--dur-move) var(--ease-spring)';
  if (dy > 120) closeSheet(); else sheet.style.transform = '';
  dy = 0;
});
```
Give the sheet `touch-action: none` so the browser doesn't scroll instead.

## 5. Reveal with masks

```css
.reveal{ clip-path: inset(0 0 100% 0 round 12px); }
.reveal.in{ clip-path: inset(0 0 0 0 round 12px); transition: clip-path var(--dur-big) var(--ease-out); }

/* circle from a point: set --x/--y in px from JS */
.circle{ clip-path: circle(0 at var(--x,50%) var(--y,50%)); }
.circle.in{ clip-path: circle(150% at var(--x,50%) var(--y,50%)); transition: clip-path var(--dur-big) var(--ease-out); }
```
```js
requestAnimationFrame(() => el.classList.add('in')); // add after the element is in the DOM
```

## 6. Stage the focus

```css
.backdrop{ position:fixed; inset:0; background:rgba(0,0,0,.4); opacity:0; transition:opacity var(--dur-move) var(--ease-out); }
.backdrop.on{ opacity:1; }
@supports (backdrop-filter: blur(2px)){ .backdrop.on{ backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px); } }

.stagger > *{ opacity:0; transform:translateY(8px); }
.stagger.in > *{ opacity:1; transform:none;
  transition: opacity var(--dur-move) var(--ease-out), transform var(--dur-move) var(--ease-out);
  transition-delay: calc(min(var(--i,0), 6) * 45ms); }
```
```js
[...list.children].forEach((c, i) => c.style.setProperty('--i', i));
requestAnimationFrame(() => list.classList.add('in'));
```

## 7. Hit areas bigger than the icon

```css
.icon-btn{ position:relative; width:28px; height:28px; }
.icon-btn::before{ content:''; position:absolute; inset:-8px; } /* 44px tap area */
.actions{ display:flex; gap:8px; }
.primary{ min-height:48px; }
```
Thumb zone: put the main action in a bottom bar padded with `padding-bottom: max(12px, env(safe-area-inset-bottom))`.

## 9. Optimistic UI + skeleton

```js
async function markDone(item, el){
  el.classList.add('done'); pulse(el);                  // show it now
  try { await callServer('done', item.id); }
  catch { el.classList.remove('done'); toast("Didn't save — try again"); }
}
```
```css
.skel{ background: linear-gradient(90deg, #0001 25%, #0002 50%, #0001 75%); background-size: 200% 100%;
  animation: skel 1.2s linear infinite; border-radius: 8px; }
@keyframes skel{ to{ background-position: -200% 0; } }
```
Only show a skeleton if the wait passes ~300ms (start a timer), so fast loads don't flicker.

## 10. Animate from the origin

```js
// popover grows from its trigger
function openMenu(btn, menu){
  const r = btn.getBoundingClientRect();
  menu.style.transformOrigin = `${r.left + r.width/2 > innerWidth/2 ? 'right' : 'left'} top`;
  menu.classList.add('open');
}
// circle reveal from the tap point
el.addEventListener('pointerdown', e => {
  const r = target.getBoundingClientRect();
  target.style.setProperty('--x', `${e.clientX - r.left}px`);
  target.style.setProperty('--y', `${e.clientY - r.top}px`);
});
```
```css
.menu{ opacity:0; transform:scale(.92); pointer-events:none;
  transition: opacity var(--dur-micro) var(--ease-in), transform var(--dur-micro) var(--ease-in); }
.menu.open{ opacity:1; transform:none; pointer-events:auto;
  transition-timing-function: var(--ease-out); }
```

## Haptics and sound

```js
const fx = {
  muted: localStorage.getItem('fx:mute') === '1',
  clips: {},
  load(name, src){ const a = new Audio(src); a.preload = 'auto'; a.volume = .5; this.clips[name] = a; },
  play(name){ if (this.muted) return; const a = this.clips[name]; if (!a) return;
    const c = a.cloneNode(); c.volume = a.volume; c.play().catch(() => {}); },
  buzz(ms = 12){ if (!this.muted && navigator.vibrate) navigator.vibrate(ms); } // Android only; iPhone ignores it
};
// on success: pulse(el); fx.play('ding'); fx.buzz();
```
iOS only allows audio after a user gesture, so the first sound must come from a tap handler.

## Empty, loading and error states

```js
function renderList(el, state){
  if (state.loading) { el.innerHTML = '<div class="skel" style="height:56px"></div>'.repeat(3); return; }
  if (state.error) { el.innerHTML = `<div class="state"><p>Couldn't load scores. Check your connection.</p><button class="pill" data-retry>Retry</button></div>`; return; }
  if (!state.items.length) { el.innerHTML = `<div class="state"><p>No scores yet today.</p><button class="pill" data-go="five">Play Five</button></div>`; return; }
  el.innerHTML = state.items.map(rowHtml).join('');
}
```
```css
.state{ display:grid; place-items:center; gap:10px; padding:32px 16px; text-align:center; color:var(--muted); }
```

## Forms and inputs

```html
<input id="code" inputmode="numeric" autocomplete="one-time-code" enterkeyhint="go" maxlength="4" aria-describedby="code-msg">
<input id="name" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="done">
<input type="search" enterkeyhint="search">
<p id="code-msg" class="field-msg" aria-live="polite"></p>
```
```js
code.addEventListener('blur', () => {
  const ok = /^\d{4}$/.test(code.value);
  code.setAttribute('aria-invalid', !ok);
  document.getElementById('code-msg').textContent = ok ? '' : 'PIN is 4 numbers';
});
```
```css
.field-msg{ min-height:1.2em; font-size:14px; color:#c0392b; margin:4px 0 0; } /* reserve space so nothing jumps */
input[aria-invalid="true"]{ border-color:#c0392b; }
```

## Undo instead of confirm

```js
function removeWithUndo({ apply, revert, commit, label }){
  apply();                                   // update the UI now
  let undone = false;
  const t = setTimeout(() => { if (!undone) commit(); }, 5000);   // send to server after the window
  showToast(label, { action: 'Undo', ms: 5000, onAction(){ undone = true; clearTimeout(t); revert(); } });
}
// removeWithUndo({ label:'Removed from favorites', apply:()=>tile.remove(), revert:()=>grid.insertBefore(tile, next), commit:()=>saveFavs() })
```
The toast needs `pointer-events:auto` on its button and a 44px tap target, and should sit above the bottom safe area.

## Gestures

```js
// horizontal swipe on a card without breaking taps or vertical scroll
let sx, sy, axis = null;
card.style.touchAction = 'pan-y';
card.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; axis = null; });
card.addEventListener('pointermove', e => {
  const dx = e.clientX - sx, dy = e.clientY - sy;
  if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  if (axis === 'x') card.style.transform = `translateX(${dx}px)`;
});
card.addEventListener('pointerup', e => {
  const dx = e.clientX - sx;
  card.style.transition = 'transform var(--dur-move) var(--ease-out)';
  if (axis === 'x' && Math.abs(dx) > 90) onSwipe(dx > 0 ? 'right' : 'left'); else card.style.transform = '';
});

// long-press with feedback while holding
function longPress(el, fn, ms = 450){
  let t, x, y;
  el.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; el.classList.add('holding'); t = setTimeout(() => { el.classList.remove('holding'); fn(); }, ms); });
  const cancel = () => { clearTimeout(t); el.classList.remove('holding'); };
  el.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) cancel(); });
  ['pointerup','pointercancel','pointerleave'].forEach(ev => el.addEventListener(ev, cancel));
  el.addEventListener('contextmenu', e => e.preventDefault());
}
```
```css
.holding{ transform:scale(.95); transition:transform 450ms linear; }
```

## Game feel

```js
// screen shake (canvas): offset the draw by a decaying random amount
let shake = 0;
function hit(power = 6){ if (!reduced) shake = power; hitStop(60); }
function drawFrame(ctx){
  ctx.save();
  if (shake > .3){ ctx.translate((Math.random()-.5)*shake*2, (Math.random()-.5)*shake*2); shake *= .85; }
  drawWorld(ctx); ctx.restore();
}
// hit stop: skip updates (not draws) for a few ms
let frozenUntil = 0;
const hitStop = ms => frozenUntil = performance.now() + ms;
function loop(t){ if (t >= frozenUntil) update(); drawFrame(ctx); requestAnimationFrame(loop); }

// count-up score
function countUp(el, to, ms = 600){
  if (reduced) { el.textContent = to.toLocaleString(); return; }
  const from = +el.dataset.v || 0, t0 = performance.now();
  (function step(t){ const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * e).toLocaleString();
    if (p < 1) requestAnimationFrame(step); else { el.dataset.v = to; pulse(el); } })(t0);
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
```

## Split-flap reveal

```html
<div class="flap" aria-label="TIGERS WIN"></div>
```
```css
.flap{ display:flex; gap:2px; font:700 1.6rem/1 ui-monospace, "SF Mono", monospace; }
.flap span{ display:inline-block; min-width:1ch; padding:.15em .1em; background:var(--surface-2);
  border-radius:4px; text-align:center; }
.flap span.tick{ animation: flip 80ms var(--ease-in); }
@keyframes flip{ 50%{ transform:scaleY(.2); opacity:.6; } }
```
```js
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function splitFlap(el, text, { tick = 40, gap = 40, flips = 5 } = {}){
  el.setAttribute('aria-label', text);
  el.innerHTML = '';
  const cells = [...text].map(ch => {
    const s = document.createElement('span'); s.setAttribute('aria-hidden', 'true');
    s.textContent = ch === ' ' ? ' ' : ' '; el.append(s); return s;
  });
  if (reduced){ cells.forEach((s, i) => s.textContent = text[i] === ' ' ? ' ' : text[i]); return; }
  let done = 0;
  cells.forEach((s, i) => {
    const final = text[i];
    if (final === ' '){ s.textContent = ' '; if (++done === cells.length) pulse(el); return; }
    let n = flips;
    setTimeout(function step(){
      s.classList.remove('tick'); void s.offsetWidth; s.classList.add('tick');
      s.textContent = n-- > 0 ? CHARS[Math.random() * CHARS.length | 0] : final;
      if (n >= 0) setTimeout(step, tick); else if (++done === cells.length) pulse(el);
    }, i * gap);
  });
}
// keep total under ~600ms: i*gap + flips*tick for the last cell
```

## Before/after slider

```html
<div class="ba" style="--pos:50%">
  <img src="after.jpg" alt="After: kitchen with new cabinets">
  <img class="ba-before" src="before.jpg" alt="Before: original kitchen">
  <span class="ba-tag l">Before</span><span class="ba-tag r">After</span>
  <div class="ba-handle" aria-hidden="true"></div>
  <input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Compare before and after">
</div>
```
```css
.ba{ position:relative; aspect-ratio:4/3; overflow:hidden; border-radius:12px; touch-action:pan-y; user-select:none; }
.ba img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
.ba-before{ clip-path: inset(0 calc(100% - var(--pos)) 0 0); }
.ba-handle{ position:absolute; top:0; bottom:0; left:var(--pos); width:2px; background:#fff; translate:-1px 0; }
.ba-handle::after{ content:""; position:absolute; top:50%; left:50%; width:44px; height:44px; translate:-50% -50%;
  border-radius:50%; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.3); }
.ba-tag{ position:absolute; top:10px; padding:2px 8px; border-radius:6px; background:rgba(0,0,0,.55); color:#fff; font-size:13px; }
.ba-tag.l{ left:10px; } .ba-tag.r{ right:10px; }
.ba-range{ position:absolute; inset:0; width:100%; height:100%; opacity:0; margin:0; cursor:ew-resize; }
.ba-range:focus-visible + .ba-handle, .ba:has(.ba-range:focus-visible) .ba-handle::after{ outline:3px solid #4c8dff; }
```
```js
// The invisible range input handles mouse, keyboard and screen readers.
// On touch, drive it ourselves so a vertical swipe still scrolls the page.
document.querySelectorAll('.ba').forEach(ba => {
  const range = ba.querySelector('.ba-range');
  const set = p => { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--pos', p + '%'); range.value = p; };
  range.addEventListener('input', () => set(+range.value));
  let x0, y0, dragging = false;
  const pct = e => (e.clientX - ba.getBoundingClientRect().left) / ba.clientWidth * 100;
  ba.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; x0 = e.clientX; y0 = e.clientY; dragging = null; });
  ba.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' || dragging === false) return;
    if (dragging === null){                       // decide direction after ~8px
      const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
      if (dx < 8 && dy < 8) return;
      dragging = dx > dy; if (!dragging) return;
      ba.setPointerCapture(e.pointerId);
    }
    set(pct(e));
  });
  ba.addEventListener('pointerup', e => { if (e.pointerType === 'touch' && dragging === null) set(pct(e)); dragging = false; }); // tap = jump
});
```

## Dark mode feel

```css
:root{ --surface:#fff; --surface-2:#f4f4f5; --ink:#111; }
@media (prefers-color-scheme: dark){
  :root{ --surface:#121214; --surface-2:#1d1d21; --ink:#ececf0; }  /* near-black, not #000 */
  .card{ box-shadow:none; background:var(--surface-2); }              /* elevation = lighter surface */
  .backdrop.on{ background:rgba(0,0,0,.6); }                          /* dim harder on dark */
}
```

## Reduced motion

```css
@media (prefers-reduced-motion: reduce){
  :root{ --dur-move: 160ms; --dur-big: 160ms; }
  .pulse{ animation: none; outline: 2px solid currentColor; outline-offset: 2px; } /* still confirms */
  .stagger > *{ transform:none; transition-delay:0s !important; }
  .reveal, .circle{ clip-path:none !important; }
  .reveal:not(.in), .circle:not(.in){ opacity:0; }
  .reveal.in, .circle.in{ opacity:1; transition: opacity 160ms ease; }
  .swap .ic{ filter:none !important; transform:none !important; }
  .backdrop.on{ backdrop-filter:none; -webkit-backdrop-filter:none; }
  button:active, .tap:active{ transform:none; } /* keep the brightness change */
}
```
In JS, check `matchMedia('(prefers-reduced-motion: reduce)').matches` before Web Animations or View Transitions and skip straight to the end state.
