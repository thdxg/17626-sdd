// Automated V2 baseline / Step 5 rerun (Yuting). Usage: start the app (npm run preview or npm run dev in frontend/),
// then: node docs/a4/tools/playwright-baseline.js http://localhost:4173  (needs: npm i -D playwright; npx playwright install chromium)
// Prints JSON for CR-1 (text and status styles), CR-2 (20-trial latency), CR-3 (role records) and CR-4 (keystroke counts).
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:4173';
const measure = fs.readFileSync(require('path').join(__dirname, 'measure.js'), 'utf8');
const out = {};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
  const server = await ctx.newPage();
  await server.goto(BASE + '/');
  await server.getByRole('button', { name: 'Reset demo data' }).click();
  await server.getByRole('button', { name: 'Server', exact: true }).click();
  await server.getByRole('button', { name: /Table 12/ }).click();
  async function allergyOrder(seat, dishes, allergen = 'Peanuts') {
    await server.getByRole('button', { name: `Seat ${seat}`, exact: true }).click();
    await server.getByRole('group', { name: 'Allergens' }).getByRole('button', { name: allergen }).click();
    await server.getByRole('button', { name: 'severe allergy' }).click();
    await server.getByRole('button', { name: 'Traces: yes' }).click();
    await server.getByRole('button', { name: 'Save allergy' }).click();
    for (const d of dishes) await server.getByRole('button', { name: `Add ${d}` }).click();
    await server.getByRole('button', { name: 'Send order' }).click();
  }
  await allergyOrder(1, ['Roast chicken', 'Green salad', 'Mushroom risotto', 'Steak frites']);

  // Kitchen tab as station lead, no sign-in (CR-3 reproduction)
  const kitchen = await ctx.newPage();
  await kitchen.goto(BASE + '/');
  await kitchen.getByRole('button', { name: 'Station lead' }).click();
  out.cr3_reachedKitchenWithoutSignIn = kitchen.url();
  const ticket = kitchen.locator('.ticket', { hasText: 'Roast chicken' });
  await ticket.getByRole('button', { name: 'Acknowledge' }).click();
  const item = (d) => kitchen.locator('[data-testid="kitchen-item"]', { hasText: d });
  await item('Roast chicken').getByRole('button', { name: 'Confirm', exact: true }).click();
  await item('Steak frites').getByRole('button', { name: 'Confirm', exact: true }).click();
  await item('Green salad').getByRole('button', { name: 'Cannot confirm' }).click();
  await item('Green salad').locator('input').fill('Supplier label missing for the dressing');
  await item('Green salad').getByRole('button', { name: 'Save' }).click();


  // Expediter in a third tab signs off Steak frites
  const exp = await ctx.newPage();
  await exp.goto(BASE + '/');
  await exp.getByRole('button', { name: 'Expediter' }).click();
  await exp.locator('[data-testid="kitchen-item"]', { hasText: 'Steak frites' }).getByRole('button', { name: 'Sign off' }).click();
  out.cr3_records = await kitchen.locator('.record').allInnerTexts();

  // Second order left unacknowledged, so "Sent" is on screen too
  await allergyOrder(2, ['Fish & chips'], 'Milk');
  await kitchen.waitForTimeout(300);
  await kitchen.bringToFront();
  await kitchen.evaluate(measure);
  out.cr1_text = await kitchen.evaluate(() => auditKitchenText());
  out.cr1_status = await kitchen.evaluate(() => auditStatusStyles());
  out.cr1_alarm = await kitchen.evaluate(() => { const e = document.querySelector('.alarm'); if(!e) return null; const c = getComputedStyle(e); return { text: e.textContent, px: c.fontSize, weight: c.fontWeight, color: c.color, bg: c.backgroundColor }; });
  out.cr1_aboveFold = await kitchen.evaluate(() => [...document.querySelectorAll('[data-testid="kitchen-item"]')].map(e => ({ text: e.querySelector('.dish-name')?.textContent, top: Math.round(e.getBoundingClientRect().top), visible: e.getBoundingClientRect().bottom <= innerHeight })));
  await kitchen.screenshot({ path: require('path').join(__dirname, 'kitchen-1024.png'), fullPage: false });

  // CR-2 latency: 20 trials, kitchen Acknowledge -> tablet shows it
  const lat = [];
  for (let i = 0; i < 20; i++) {
    await server.getByRole('button', { name: `Seat ${3 + (i % 2)}`, exact: true }).click();
    await server.getByRole('group', { name: 'Allergens' }).getByRole('button', { name: 'Peanuts' }).click();
    await server.getByRole('button', { name: 'severe allergy' }).click();
    await server.getByRole('button', { name: 'Traces: yes' }).click();
    await server.getByRole('button', { name: 'Save allergy' }).click();
    await server.getByRole('button', { name: 'Add Roast chicken' }).click();
    await server.getByRole('button', { name: 'Send order' }).click();
    const before = await server.evaluate(() => (document.body.innerText.match(/Kitchen: Acknowledged/g) || []).length);
    await server.evaluate((b) => { window.__seen = null; const o = new MutationObserver(() => { if ((document.body.innerText.match(/Kitchen: Acknowledged/g) || []).length > b && !window.__seen) { window.__seen = performance.timeOrigin + performance.now(); o.disconnect(); } }); o.observe(document.body, { subtree: true, childList: true, characterData: true }); }, before);
    const btn = kitchen.locator('.ticket').filter({ has: kitchen.getByRole('button', { name: 'Acknowledge' }) }).first().getByRole('button', { name: 'Acknowledge' });
    await btn.waitFor();
    const t0 = await kitchen.evaluate(() => performance.timeOrigin + performance.now());
    await btn.click();
    await server.waitForFunction(() => window.__seen !== null, null, { timeout: 10000 });
    const seen = await server.evaluate(() => window.__seen);
    lat.push(Math.round(seen - t0));
  }
  lat.sort((a, b) => a - b);
  out.cr2_latency_ms = { trials: lat, median: (lat[9] + lat[10]) / 2, worst: lat[19] };

  // CR-2 separate devices: two contexts share nothing
  const ctx2 = await browser.newContext();
  const other = await ctx2.newPage();
  await other.goto(BASE + '/');
  await other.getByRole('button', { name: 'Server', exact: true }).click();
  await other.getByRole('button', { name: /Table 12/ }).click();
  out.cr2_secondDeviceSeesOrder = (await other.locator('body').innerText()).includes('Roast chicken');

  // CR-4: keystrokes needed per reason
  const reasons = ['Supplier label missing for the dressing', 'Shared fryer, cannot clean in time', 'Recipe changed today, record not updated', 'Unknown ingredient in the daily special', 'Garnish contains walnuts, cannot remove'];
  out.cr4_keystrokes = reasons.map((r) => ({ reason: r, chars: r.length, taps: 1 + 1 + r.length + 1 }));
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
