---
name: "ui-feel"
description: Interaction, motion and UX-law rules that make a web app feel polished and native on a phone — press feedback, confirm pulses, shared-element expands, icon crossfades, rubber-band edges, mask reveals, staged focus, split-flap reveals, before/after sliders, Fitts's/Hick's/Jakob's laws, the Doherty threshold, origin-aware motion, empty/loading/error states, forms, undo, gestures, game feel, haptics and sound, reduced motion, and iPhone Safari quirks. Use this whenever you build, fix, review or polish any screen, button, form, modal, sheet, list, card, game or animation in a web app or site, or when the user says it feels clunky, laggy, cheap, janky, hard to tap or confusing, even if they never say "UX" or "animation". Pairs with impeccable/frontend-design (which own visual style); this skill owns how things respond and move.
---

# UI Feel

Visual style decides how an app looks. This skill decides how it *feels*: does every tap answer back, does the eye know where to go, does anything make you wait or miss. Most of the apps this is used on are small vanilla HTML/CSS/JS apps played on iPhones in mobile Safari, often installed to the home screen, so everything here works without a framework.

Leave visual identity (color, type, layout style) to impeccable or frontend-design if the repo has them. Don't restyle a screen to apply this skill; add feel to what's there.

## How to use it

- **Building something new:** apply the Motion baseline and the iPhone basics from the start, then pick the patterns from the 10 that fit what you're building. Not every screen needs every pattern; a calm settings page needs press states and Hick's law, not mask reveals.
- **Reviewing or polishing:** run the Review checklist at the bottom on the screen, then fix the top items in order. Report what you changed as a short before/after list.
- **Code:** copy-ready snippets for every pattern are in `references/patterns.md`. Read the section you need rather than the whole file.

## Motion baseline

Use these tokens instead of inventing new timings per element, so the whole app moves with one rhythm.

```css
:root{
  --dur-tap: 120ms;    /* press states, toggles */
  --dur-micro: 180ms;  /* icon swaps, pulses, small fades */
  --dur-move: 300ms;   /* sheets, cards expanding, page moves */
  --dur-big: 420ms;    /* full-screen reveals; rarely longer */
  --ease-out: cubic-bezier(.2,.8,.2,1);       /* things arriving */
  --ease-in: cubic-bezier(.4,0,1,1);          /* things leaving (run ~25% faster than arrivals) */
  --ease-spring: cubic-bezier(.34,1.56,.64,1);/* small overshoot: pulses, pops */
}
```

- Animate only `transform`, `opacity` and `filter`. Animating `width`, `height`, `top`, `left` or `box-shadow` forces layout or paint every frame and stutters on older iPhones. Fake size changes with `scale`, fake shadows with an opacity-faded pseudo-element.
- Things entering ease out (fast start, gentle stop); things leaving ease in and go a bit quicker. A user who tapped "close" wants it gone.
- Nothing the user waits through should pass ~400ms. Long animations feel impressive once and slow every time after.
- Motion should explain something (where this came from, what changed, what to look at). If it explains nothing, cut it.

## The 10 patterns

Each one: the rule, when it fits, when it doesn't, and the numbers. Code is in `references/patterns.md` under the same heading.

### 1. Pulse to confirm
A quick scale bump (1 → 1.12 → 1, ~180ms, spring ease) on the element the user just acted on, at the moment the action *succeeds*: saved, liked, word accepted, score posted. It tells the finger "that worked" without a toast.
- Fits: like/favorite, correct answer, add to list, submit success.
- Skip: actions that failed (shake or color instead), or anything fired dozens of times a second.
- Trigger it on success, not on tap. A pulse on a save that then fails is a lie.

### 2. Expand the same element
When a card opens into its detail, grow *that card* into the detail view instead of cutting to a new screen. The user's eye never loses the thing they tapped. Use the View Transitions API (`document.startViewTransition` + matching `view-transition-name`) where supported, with a FLIP fallback (measure first/last rect, animate transform) or a plain fade where it isn't. 250–350ms.
- Fits: tiles → game, list row → detail, thumbnail → full image.
- Skip: when the destination has nothing to do with the source.

### 3. Crossfade icons with blur
When an icon swaps (play↔pause, menu↔close, copy↔check), stack both and crossfade: outgoing goes to `opacity:0; filter:blur(4px); scale(.6)`, incoming comes from the same and settles at full. ~180ms. Much smoother than a hard swap, and the blur hides the shapes not lining up.
- Fits: any two-state icon button.
- Skip: icons that change many times per second (a timer digit).

### 4. Rubber band past the edge
Dragging past the end of a sheet, carousel or custom scroller should resist (the content moves a shrinking fraction of the finger, e.g. `offset = limit * (1 - 1/(over/limit*0.55+1))`) and spring back on release (~300ms, spring ease). A hard stop feels broken; free movement past the edge feels loose.
- Fits: custom draggable sheets, carousels, pull-to-refresh, game boards you can pan.
- Skip: native page scroll. iOS already rubber-bands it; don't fight it.

### 5. Reveal with masks
Bring content in with `clip-path` (an inset or circle growing open) instead of only fading. A reveal says "this was here, now uncovered", which suits results, answers and hidden tiles. 300–420ms, ease-out. Circle reveals should grow from where the user tapped (see #10).
- Fits: results cards, answer reveals, a board flipping, "you won" moments.
- Skip: ordinary text and menus; plain fades are calmer there.

### 6. Stage the focus
Show one important thing at a time. When a modal or sheet opens, dim the background (`rgba(0,0,0,.4)`) and optionally blur it slightly, so there is one obvious place to look. When several items enter together, stagger them 30–60ms apart in order of importance (headline, then key number, then buttons), capped so the last arrives within ~400ms.
- Fits: modals, results screens, onboarding, lists that load in.
- Skip: staggering long lists item by item (cap it at the first ~6 visible items, show the rest at once).

### 7. Fitts's law
The time to hit a target depends on its size and distance. So: tap targets at least 44×44 CSS px (Apple's minimum; 48 is better for a main action), the main action big and in the bottom third where thumbs live, and at least 8px between neighbouring targets. Small-looking icons can have a bigger invisible hit area with padding or a `::before`.
- Destructive buttons (delete, reset, quit game) go *away* from the main action, not next to it.
- On an iPhone mini, the top corners are the hardest spots to reach; don't put anything frequent there.

### 8. Hick's law
Decision time grows with the number of choices. Give each screen one clearly primary action (filled button) and make the rest visibly secondary (outline or text). Hide rare options behind "More" or a second step (progressive disclosure). Group long lists into labelled sections of about 3–7.
- If you're adding a button, ask which existing one can go or move.

### 9. Doherty threshold
People stay in flow when the app answers within ~400ms; under ~100ms feels instant.
- Every tap shows a pressed state immediately (`:active` scale .96 / darken), even before any work happens.
- Update the UI optimistically (mark it done, show the score) and sync to the server in the background; roll back with a message only if it fails.
- Anything over ~400ms gets a skeleton or a progress hint shaped like the content coming; over ~2s, say what's happening.
- Preload what the next tap will need (the next screen's data, the game file) while the user is still reading.

### 10. Animate from the origin
Things should come from where they belong. A menu grows from the button that opened it (`transform-origin` set to the button's side), a sheet slides from the edge it lives on, a ripple or circle reveal starts at the touch point, a toast drops from where it rests. When it closes, it goes back the same way. Motion with a source reads as cause and effect; motion from nowhere reads as decoration.

## More patterns

Code for these is in `references/patterns.md` under the same headings.

### Feedback beyond motion: haptics and sound
`navigator.vibrate()` works on Android but does nothing in iPhone Safari, so never rely on it: pair it with a visual pulse. Sounds should be short (under ~300ms), quiet, tied to meaningful moments (correct, wrong, win), and covered by a mute setting the app remembers. Never play sound on page load, and preload the clips so they fire instantly (#9).

### Empty, loading and error states
Every screen that shows data has three more states, and each needs designing, not just the happy path.
- **Empty:** say what will appear here and give the one action that fills it ("No scores yet — play today's Five").
- **Loading:** a skeleton shaped like the real content after ~300ms (#9); never a blank screen.
- **Error:** plain words on what happened and what to do next, with a Retry button. Keep whatever the user already had on screen.

### Forms and inputs
- Pick the right keyboard: `inputmode` (`numeric`, `email`, `search`), `autocomplete` (`name`, `nickname`, `one-time-code`), `enterkeyhint` (`go`, `send`, `done`), and `autocapitalize`/`spellcheck="false"` for names and codes.
- Check as the user goes (after they leave a field, or once the input is long enough), not only on submit, and put the message next to the field.
- Never wipe what someone typed because of an error. Keep the submit button enabled and explain what's missing instead of greying it out with no reason.
- Put a visible label above every field, not beside it and not only as placeholder text: placeholders vanish as soon as you type, and side labels squeeze the input on a phone. Keep inputs at 16px+ (see iPhone basics).

### Undo instead of "Are you sure?"
For anything reversible (remove a favorite, leave a crew, clear a board), do it immediately and show a toast with Undo for about 5 seconds. Delay the server call until the toast expires, or reverse it on Undo. Confirmation dialogs train people to tap "Yes" without reading; keep them for actions that truly can't be undone, and then name the consequence on the button ("Delete crew", not "OK").

### Gestures
- Every swipe or long-press needs a visible button that does the same thing; gestures are invisible and some users never find them.
- Don't hijack the left edge (iOS swipe-back) or the top of the page (pull-to-refresh) unless the screen really needs it. For custom drag areas set `touch-action` precisely (`pan-y` for horizontal swipes, `none` only for full drag surfaces) and `overscroll-behavior: contain`.
- Start a drag after ~8px of movement so taps still work, and decide horizontal vs vertical from the first few pixels.
- Long-press: about 450ms, give feedback while holding (a slight shrink or fill), and cancel if the finger moves.

### Game feel
For arcade-style games and puzzle wins:
- **Screen shake:** short (150–250ms), small (4–8px), decaying; for big hits only.
- **Hit stop:** freeze the game 40–80ms on a big impact so it lands.
- **Count-up scores:** animate numbers up over 400–800ms with ease-out, and pulse at the end (#1).
- **Combos and streaks:** show the count growing near the action, reset clearly.
- **Juice on input:** squash/stretch on jump and land, particles on collect, a flash on damage. Keep it readable: the player should always see what hit them.
- Respect reduced motion here too: drop shake and particles, keep the count-up (or show the final number) and the color flash.

### Split-flap reveal
For text that *arrives* as news, like a score, a final answer, a daily word or a scoreboard line, flip each character through a few random letters before it lands on the real one, staggering left to right (airport departure board). Each cell flips every ~40ms, cells settle 30–50ms apart, and the whole thing finishes within ~600ms. Pulse the line once when the last cell lands (#1). Animate only `transform`/`opacity` on the flap; swap the character with `textContent`.
- Fits: results headlines, score reveals, scoreboard-themed apps, a puzzle answer.
- Skip: body text, anything the user reads more than once, or text longer than ~20 characters (it turns into noise).
- Reduced motion: show the final text with a short fade. Use a monospace or tabular-number font so the width doesn't jump.
- Accessibility: put the final text in `aria-label` on the container and `aria-hidden` on the flipping cells, so screen readers don't read the random letters.

### Before/after slider
Two images stacked with a draggable divider; the top one is clipped with `clip-path: inset(0 X% 0 0)`. The handle is a 44px+ target (#7), drags start after a few px of horizontal movement, and the container uses `touch-action: pan-y` so the page still scrolls vertically (see Gestures). Tapping anywhere jumps the divider there. Label both sides ("Before" / "After") and start at 50%.
- Fits: rehab/flip photos, renovation listings, edits, redesigns.
- Make it a real `<input type="range">` underneath (or `role="slider"` with arrow-key support) so it works with a keyboard and screen reader.
- Both images must be the same aspect ratio and framing, or the comparison is meaningless.

### Celebration budget
Confetti, big reveals and fanfare are for rare moments: a win, a streak milestone, a first. If every small action celebrates, nothing feels special and the app feels noisy. Scale the celebration to how rare the moment is: small pulse for a correct answer, bigger reveal for finishing the puzzle, confetti for a perfect game or #1 on the board.

### Dark mode feel
Check every state in both themes: pressed, disabled, selected, focus rings, and backdrops. Shadows barely show on dark backgrounds, so use lighter surfaces for elevation instead. Don't use pure black (#000) with pure white text for big areas; it smears on OLED while scrolling. Recheck contrast for colored tiles and badges, which often pass in light and fail in dark.

### More UX laws
- **Jakob's law:** people expect your app to work like the apps they already use. Copy familiar patterns (Wordle-style tiles, iOS-style sheets, back in the top left) unless there's a strong reason not to.
- **Peak-end rule:** people judge an experience by its best moment and its ending. Make the results screen and the share card great, even if a middle step is plain.
- **Goal-gradient effect:** people speed up as a goal gets close. Show progress ("3 of 4 done", a filling bar, streak days) and make the last step obvious.

## Clarity basics

Small habits that stop people getting lost or stuck. Several sharpen rules above; apply them on every screen.

- **Main button in the same spot.** The primary action (Next, Submit, Play) sits in the same place on every step and screen, ideally a full-width bottom button in thumb reach, so muscle memory works. Don't swap Back/Next order between screens or move the main button when content changes length.
- **Errors explain the fix.** Say what to do, not just what's wrong: "PIN is 4 numbers" or "Pick a name under 20 letters", never "Invalid input" or "Error 400". Show it next to the problem, in plain words.
- **Keep scroll position.** Going back to a list or hub returns to the same spot, with the same tab and filters, instead of jumping to the top. Save `scrollTop` per view (e.g. in `sessionStorage`) when leaving and restore it on return; for real page navigation set `history.scrollRestoration = 'auto'`.
- **Show progress.** Multi-step flows say where you are ("Step 2 of 4" or dots); uploads and long tasks show a real percentage when you have one. Knowing how much is left keeps people going (goal-gradient effect).
- **Clear selected states.** Selected must look different from hover, focus and normal, and not by color alone: add a check, a filled background, a bolder border or weight. Set `aria-pressed` / `aria-selected` / `aria-current` so screen readers know too.
- **Separate destructive actions.** Delete, reset, leave and quit sit apart from the main action, styled differently (red text or outline, never the same filled style), and pair with Undo where possible (see Undo).
- **Empty states teach.** An empty screen explains what will show up, how to get it there, and gives the button that does it; a sample or ghost row helps people picture it.
- **Explain disabled buttons.** If a button has to be disabled, say why right next to it ("Pick 4 tiles to submit"), or leave it tappable and show the reason when tapped. A grey button with no reason looks broken.
- **Readable line length.** Paragraphs run 45–75 characters per line: `p { max-inline-size: 65ch; }`. On a phone this mostly happens naturally; it matters on iPad, desktop and TV layouts, where full-width text gets hard to follow.

## Accessibility

- **Reduced motion:** wrap movement in `@media (prefers-reduced-motion: no-preference)` or give a `reduce` alternative for every pattern. Reduced means *gentler*, not silent: swap slides, scales, blurs and staggers for short opacity fades, and keep confirmations (a color change or quick fade instead of the pulse). Never use a blanket `* { animation: none }` that also erases feedback the user needs.
- Never let motion carry meaning alone: a correct answer also changes color or shows ✓, a mistake also says what was wrong.
- Keep contrast readable in every state, including pressed, disabled and dimmed-behind-a-modal states.
- Keyboard users still need a visible `:focus-visible` ring; don't remove outlines without replacing them.
- Don't flash anything more than 3 times a second.

## iPhone and Safari basics

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` and pad fixed bars with `env(safe-area-inset-*)` so nothing hides under the notch or home bar.
- `touch-action: manipulation` on buttons and game areas removes double-tap-zoom delays; `-webkit-tap-highlight-color: transparent` removes the grey flash so your own `:active` state shows instead. Add an empty `touchstart` listener on `document` (passive) if `:active` doesn't fire on iOS.
- No hover-only features. Wrap hover styles in `@media (hover: hover)` so they don't stick after a tap.
- Inputs need `font-size: 16px` or more, or Safari zooms the page when they're focused.
- Use `100dvh` (with `100vh` fallback) for full-height screens so the toolbar doesn't cut them off.
- `overscroll-behavior: contain` on scrollable panels inside a page stops the whole page from bouncing behind them.
- Avoid shortcuts on F1–F12 in any keyboard support you add; they open system features on the target computers.
- Test at 375×667 (iPhone mini/SE size) as well as a larger phone; the mini is where crowding shows first.

## Review checklist

Run this on the screen and report the top 3–6 fixes in order of impact, each as *problem → fix*.

1. **Press feedback:** does every tappable thing respond within ~100ms (pressed state)? (#9)
2. **Success feedback:** does each important action confirm itself where the user's eye already is? (#1)
3. **Targets:** any tap target under 44px, crowded together, or a destructive button next to the main one? (#7)
4. **Choices:** is there one obvious primary action? Too many equal-weight buttons? (#8)
5. **Waiting:** any step over ~400ms without a skeleton/progress, or blocking on a server round-trip that could be optimistic? (#9)
6. **Continuity:** do screens/modals cut abruptly where an expand, origin-aware open or crossfade would keep the eye oriented? (#2, #3, #10)
7. **Focus:** when something important appears, is everything else quieted? (#6)
8. **Edges:** do custom drags stop dead or fly loose at the end? (#4)
9. **Motion hygiene:** anything animating layout properties, over 400ms, or using inconsistent timings? (baseline)
10. **States:** are empty, loading and error states designed, with a next action in each?
11. **Forms:** right keyboard, inline messages, nothing wiped on error, labels present?
12. **Safety net:** reversible actions use Undo, not confirm dialogs? Do gestures have visible button equivalents?
13. **Clarity basics:** main button in the same spot each step? errors say the fix? back keeps scroll position? selected states clear without color? disabled buttons explain why? long text under ~75 characters a line?
14. **Delight in proportion:** are celebrations saved for rare moments? Do reveals (split-flap, masks) stay under ~600ms and only on news-type text? Does the ending (results/share) feel great? Is progress visible?
15. **Reduced motion and a11y:** does reduced motion still show feedback? contrast in both themes, focus rings, meaning without motion?
16. **iPhone:** safe areas, input zoom, sticky hover, toolbar-cut full-height screens, mini-size crowding?

## Done means

Look at the result at iPhone size (375 wide) before reporting: press each changed control, open and close each changed panel, and check once with reduced motion on (in Playwright: `page.emulateMedia({ reducedMotion: 'reduce' })`). Confirm no console errors and nothing jumps or overlaps.