// Every page opens without a crash and fits the screen (no sideways scroll) on a phone and an iPad.
import { test, expect } from '@playwright/test';

for (const path of ['/', '/tv/', '/privacy.html']) {
  test(`${path} loads cleanly`, async ({ page }) => {
    const crashes = [];
    page.on('pageerror', (e) => crashes.push(e.message));
    await page.goto(path);
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {}); // pages that keep polling never go idle
    await expect(page.locator('body')).toBeVisible();
    expect(crashes, 'uncaught errors').toEqual([]);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(sideways, 'page scrolls sideways').toBeLessThanOrEqual(1);
  });
}

test('coloring: picture is big, taps color, zoomed drags do not', async ({ page }) => {
  await page.goto('/tv/');
  const openBook = () => page.evaluate(async () => {
    const m = await import('/tv/coloring.js'), el = document.createElement('div');
    document.querySelector('#bday')?.remove(); el.id = 'bday'; document.body.append(el);
    m.showColoring(el, () => '#aa5aff');
  });
  await openBook();
  for (const [who, theirs] of [['Josie', 'bffs'], ['Junie', 'unicorn']]) { // the sisters share pages
    await page.locator(`[data-kid="${who}"]`).click();
    await expect(page.locator(`[data-key="${who}:${theirs}"]`)).toHaveCount(1);
  }
  await expect(page.locator('[data-kid="Judah"]')).toBeInViewport({ ratio: 1 }); // the tabs still fit on a phone
  await page.locator('[data-kid="Judah"]').click();
  await page.locator('.cb-thumb').first().click();
  const pic = page.locator('.page'), box = await pic.boundingBox(), win = page.viewportSize();
  expect(Math.max(box.width / win.width, box.height / win.height)).toBeGreaterThan(0.7);
  const colored = () => pic.evaluate((s) => [...s.querySelectorAll('[data-f]')].filter((x) => x.getAttribute('fill')).length);
  await page.locator('[data-zoom="0.667"]').click();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx - 60, cy, { steps: 4 }); await page.mouse.up();
  expect(await colored()).toBe(0);
  await page.mouse.click(cx, cy);
  expect(await colored()).toBe(1);

  // the art is still there after a reload, on the My art shelf
  await page.reload();
  await openBook();
  await page.locator('[data-kid="My art"]').click();
  await page.locator('.cb-thumb').click();
  await expect.poll(colored).toBe(1);
  await page.locator('[data-clear]').click();
  expect(await colored()).toBe(1); // one tap only asks
  await page.locator('[data-clear]').click();
  expect(await colored()).toBe(0);
});

test('coloring: sky fills in one tap, undo takes it back', async ({ page }) => {
  await page.goto('/tv/');
  await page.evaluate(async () => {
    const m = await import('/tv/coloring.js'), el = document.createElement('div');
    document.querySelector('#bday')?.remove(); el.id = 'bday'; document.body.append(el);
    m.showColoring(el, () => '#aa5aff');
  });
  await page.locator('[data-key="Josie:nativity"]').click();
  const undo = page.locator('[data-undo]'), pic = page.locator('.page');
  await expect(undo).toBeDisabled();
  await expect(page.locator('[data-clear]')).toBeInViewport({ ratio: 1 });
  const fills = () => pic.evaluate((s) => [...s.querySelectorAll('[data-f]')].map((x) => x.getAttribute('fill')));
  const tap = async (x, y) => { const b = await pic.boundingBox(); await page.mouse.click(b.x + (b.width * x) / 400, b.y + (b.height * y) / 300); };
  await tap(305, 30); // sky
  const sky = (await fills()).filter(Boolean).length;
  expect(sky).toBeGreaterThan(8);
  await tap(30, 160); // hills
  expect((await fills()).filter(Boolean).length).toBeGreaterThan(sky + 5);
  await undo.click();
  expect((await fills()).filter(Boolean).length).toBe(sky);
  await page.locator('[data-clear]').click(); await page.locator('[data-clear]').click();
  expect((await fills()).filter(Boolean).length).toBe(0);
  await page.locator('[data-back]').click(); // leaving the page keeps its undo steps
  await page.locator('[data-key="Josie:nativity"]').click();
  const b = await undo.boundingBox(), cdp = await page.context().newCDPSession(page); // a sliding finger still counts
  const touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dx == null ? [] : [{ x: b.x + 20 + dx, y: b.y + b.height / 2 }] });
  await touch('touchStart', 0); await touch('touchMove', 15); await touch('touchMove', 35); await touch('touchEnd');
  expect((await fills()).filter(Boolean).length).toBe(sky); // even Start over comes back, and only one step
  await undo.click();
  await expect(undo).toBeDisabled();
});

test('coloring: every page has its drawing and thumbnail', async ({ request }) => {
  const src = await (await request.get('/tv/coloring.js')).text();
  const lists = src.slice(src.indexOf('const XMAS'), src.indexOf('\n};'));
  const names = [...lists.matchAll(/'([^']+)'/g)].map((m) => m[1].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
  expect(names.length).toBeGreaterThan(90);
  for (const n of new Set(names)) for (const ext of ['svg', 'webp']) expect((await request.get(`/tv/pages/${n}.${ext}`)).status(), `${n}.${ext}`).toBe(200);
});

test('photos: swipe and arrows flip, tap closes', async ({ page }) => {
  await page.route('**/tv/tv.js*', async (route) => {
    const res = await route.fetch();
    route.fulfill({ response: res, body: (await res.text()) + '\nwindow.tvTest = { S, flip };' });
  });
  await page.goto('/tv/');
  await page.waitForFunction(() => window.tvTest);
  await page.evaluate(() => {
    tvTest.S.photos = [1, 2, 3, 4].map((n) => ({ id: `p${n}`, data: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='30'><text y='20'>${n}</text></svg>` }));
    tvTest.flip(1);
  });
  const src = () => page.locator('#photos img').getAttribute('src'), { width, height } = page.viewportSize();
  const cdp = await page.context().newCDPSession(page);
  const swipe = async (from, to) => {
    const at = (x) => [{ x: width * x, y: height * 0.3 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(from) });
    for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(from + ((to - from) * i) / 5) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const first = await src();
  await swipe(0.7, 0.3);
  await expect.poll(src).not.toBe(first);
  const second = await src();
  await swipe(0.3, 0.7);
  await expect.poll(src).toBe(first);
  await page.getByLabel('Next photo').tap();
  await expect.poll(src).toBe(second);
  await page.getByLabel('Previous photo').tap();
  await expect.poll(src).toBe(first);
  await page.touchscreen.tap(width / 2, height * 0.3);
  await expect(page.locator('#photos')).toBeHidden();
});

test('resolutions: pick an idea, check in on Sunday, get help on a tough week', async ({ page }) => {
  await page.addInitScript(() => {
    const items = JSON.parse(sessionStorage.items || '[]'), keep = () => { sessionStorage.items = JSON.stringify(items); };
    const off = () => () => {};
    localStorage.setItem('fc:tvSpace', 'testspace1234567890');
    globalThis.__CLOUD_MOCK__ = {
      onUser: (cb) => cb(null), displayUid: async () => null, getSpace: async () => ({ calendars: [], kids: ['Max', 'Josie'] }),
      watchSpace: off, watchEvents: (s, x, cb) => { cb([]); return () => {}; }, watchRides: off, watchPhotos: off,
      watchItems: (s, cb) => { cb([...items]); return () => {}; },
      putItem: async (s, i) => { const n = items.findIndex((x) => x.id === i.id); if (n < 0) items.push(i); else items[n] = i; keep(); },
      delItem: async (s, id) => { items.splice(items.findIndex((x) => x.id === id), 1); keep(); },
    };
  });
  await page.clock.setFixedTime(new Date('2026-12-29T18:00:00-05:00'));
  await page.goto('/tv/');
  await page.getByRole('button', { name: 'Make your 2027 resolutions' }).click();
  await page.locator('.gl-person[data-who="Josie"]').click();
  for (const i of await page.locator('.gl-buddies img').all()) await expect.poll(() => i.evaluate((x) => x.naturalWidth)).toBeGreaterThan(0);
  await page.locator('[data-buddy="capybara"]').click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toContainText('tap an idea first');
  await page.locator('[data-cat="Faith"]').click();
  await page.locator('[data-idea="Pray for one person every night"]').click();
  await expect(page.locator('#glText')).toHaveValue('Pray for one person every night');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toContainText('Sunday, January 3');
  await expect(page.locator('[data-face]')).toHaveCount(0); // no check-in before the year starts

  await page.clock.setFixedTime(new Date('2027-01-03T18:00:00-05:00'));
  await page.reload();
  await page.getByRole('button', { name: 'Resolution check-in: 1 to go' }).click();
  await expect(page.locator('[data-hiker="Josie"] img')).toHaveAttribute('src', 'trail/capybara.webp');
  await page.locator('.gl-person[data-who="Josie"]').click();
  await expect(page.getByText('Who did you pray for this week?')).toBeVisible();
  await page.locator('[data-face="g"]').click();
  await page.locator('[data-face="t"]').click(); // changing it doesn't add a second one
  await expect(page.locator('.gl-tip')).toBeVisible();
  await expect(page.locator('.gl-past img')).toHaveCount(1);
  await page.getByRole('button', { name: 'Watch your capybara climb!' }).click(); // a tough week still moves up
  await expect(page.getByRole('button', { name: 'Josie, 1 of 10 steps' })).toBeVisible();
  await page.locator('.gl-person[data-who="Josie"]').click();
  await page.getByRole('button', { name: 'Change buddy' }).click();
  await page.locator('[data-buddy="unicorn"]').click();
  await expect(page.locator('.gl-big')).toHaveAttribute('src', 'trail/unicorn.webp');
  await page.getByRole('button', { name: 'Make it easier' }).click();
  await page.locator('#glText').fill('Pray for <b>Mom</b>');
  await page.locator('#glText').press('Enter');
  await expect(page.locator('.gl-goal h2')).toHaveText('Pray for <b>Mom</b>');
  await expect(page.locator('.gl-past img')).toHaveCount(1);
  await page.getByRole('button', { name: 'Take it off' }).click();
  await expect(page.locator('.gl-goal')).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('.gl-goal')).toHaveCount(1);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('button', { name: '2027 resolutions', exact: true })).toBeVisible();

  // the practice climb runs without saving, and stopping it puts everything back
  await page.getByRole('button', { name: '2027 resolutions', exact: true }).click();
  const saved = await page.evaluate(() => sessionStorage.items);
  await page.getByRole('button', { name: 'See how it works' }).click();
  await expect(page.locator('[data-hiker]')).toHaveCount(4); // everyone, even without a buddy yet
  await expect(page.getByRole('button', { name: 'Josie, 2 of 10 steps' })).toBeVisible({ timeout: 10000 });
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.locator('[data-hiker]')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Josie, 1 of 10 steps' })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.items)).toBe(saved);
});

test('countdowns: a birthday that just passed is off, one coming up shows', async ({ page }) => {
  await page.addInitScript(() => {
    const off = () => () => {}, ev = (id, title, d) => ({ id, title, cal: 'friends', start: d, end: '', allDay: true, countdown: true, shared: true });
    localStorage.setItem('fc:tvSpace', 'testspace1234567890');
    globalThis.__CLOUD_MOCK__ = { onUser: (cb) => cb(null), displayUid: async () => null, getSpace: async () => ({ calendars: [], kids: ['Max'] }), watchSpace: off, watchRides: off, watchPhotos: off, watchItems: off,
      watchEvents: (s, x, cb) => { cb([ev('a', 'Max birthday', '2027-12-28'), ev('b', 'Emily birthday', '2027-01-27')]); return () => {}; } };
  });
  await page.clock.setFixedTime(new Date('2026-12-29T18:00:00-05:00'));
  await page.goto('/tv/');
  await expect(page.locator('.banner.cd')).toHaveText(/Mom birthday 29 days/);
});

test('mom’s birthday: only on Jan 27, five hens hatch five kids, then the house lights up', async ({ page }) => {
  await page.addInitScript(() => {
    const off = () => () => {};
    localStorage.setItem('fc:tvSpace', 'testspace1234567890');
    globalThis.__CLOUD_MOCK__ = { onUser: (cb) => cb(null), displayUid: async () => null, getSpace: async () => ({ calendars: [], kids: ['Max'] }), watchSpace: off, watchRides: off, watchPhotos: off, watchItems: off,
      watchEvents: (s, x, cb) => { cb([]); return () => {}; } };
  });
  await page.clock.setFixedTime(new Date('2027-01-26T18:00:00-05:00'));
  await page.goto('/tv/');
  await expect(page.locator('.pills')).toBeVisible();
  await expect(page.locator('[data-mombday]')).toHaveCount(0);
  await page.clock.setFixedTime(new Date('2027-01-27T07:00:00-05:00'));
  await page.reload();
  await page.locator('[data-mombday]').click();
  for (const hen of ['White', 'Black', 'Speckled', 'Red', 'Yellow']) await page.getByRole('button', { name: `${hen} hen` }).click();
  await expect(page.getByRole('heading', { name: 'Happy birthday, Mom!' })).toBeVisible({ timeout: 10000 });
  await expect(page.getByRole('button', { name: 'Junie: A chick to cuddle' })).toBeVisible();
  expect(await page.evaluate(() => [...document.querySelectorAll('#bday img')].filter((i) => !i.naturalWidth).length)).toBe(0);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#bday')).toBeHidden();
});

test('countdowns: same rule on the calendar app and the display', async ({ page }) => {
  await page.goto('/privacy.html');
  const run = (today) => page.evaluate(async (t) => {
    const { countdowns } = await import('/lib/events.js');
    const ev = (id, title, start) => ({ id, title, start, countdown: true });
    return countdowns([ev('a', 'Max birthday', '2027-12-28'), ev('b', 'Emily birthday', '2027-01-27')], t).map((c) => `${c.title} ${c.days}`);
  }, today);
  expect(await run('2026-12-29')).toEqual(['Emily birthday 29']);
  expect(await run('2027-03-10')).toEqual(['Max birthday 293']);
});
