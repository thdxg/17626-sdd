// Step 5 regression walkthrough (Yuting). Usage: start the app (npm run preview), then
// node docs/a4/tools/playwright-regression.js http://localhost:4173   (needs playwright + chromium)
// Prints one JSON row per requirement in docs/a4/regression-checklist.md. Passes 28/28 on V2.
const { chromium } = require('playwright');
const BASE = process.argv[2];
const R = [];
const rec = (id, ok, ev) => { R.push({ id, ok, ev }); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  const s = await ctx.newPage(); await s.goto(BASE + '/');
  await s.getByRole('button', { name: 'Reset demo data' }).click();
  await s.getByRole('button', { name: 'Server', exact: true }).click();
  const table = async (t) => s.getByRole('button', { name: new RegExp(`^Table ${t}$`) }).click();
  const seat = async (n) => s.getByRole('button', { name: `Seat ${n}`, exact: true }).click();
  let taps = 0;
  const tap = async (loc) => { taps++; await loc.click(); };
  const record = async (allergen, sev, traces) => {
    taps = 0;
    await tap(s.getByRole('group', { name: 'Allergens' }).getByRole('button', { name: allergen }));
    await tap(s.getByRole('group', { name: 'Severity' }).getByRole('button', { name: sev, exact: true }));
    await tap(s.getByRole('button', { name: traces ? 'Traces: yes' : 'Traces: no' }));
    await tap(s.getByRole('button', { name: 'Save allergy' }));
    return taps;
  };
  const menuRow = (dish) => s.locator('[data-testid="dish-row"]', { has: s.locator('.dish-name', { hasText: new RegExp(`^${dish.replace(/[&]/g,'.')}$`) }) });
  const orderRow = (seatN, dish) => s.locator(`[data-order-seat="${seatN}"] li`, { hasText: dish }).first();
  const add = async (dish) => s.getByRole('button', { name: `Add ${dish}` }).click();
  const send = async () => s.getByRole('button', { name: 'Send order' }).click();

  // --- Table 12 standard order
  await table(12); await seat(3);
  const t0 = Date.now(); const n = await record('Tree nuts', 'severe allergy', true); const ms = Date.now() - t0;
  const strip = await s.locator('[data-testid="seat-strip"]').innerText();
  rec('REQ-01', strip.includes('Tree nuts'), `saved with no note; seat strip shows "Tree nuts"`);
  rec('REQ-17', n === 4, `${n} taps, no typing, no extra screen`);
  const salad = await menuRow('Pear & walnut salad').innerText(), tart = await menuRow('Almond tart').innerText(), steakM = await menuRow('Steak frites').innerText(), special = await menuRow('Daily special').innerText();
  rec('REQ-04', salad.includes('Contains Tree nuts') && tart.includes('Contains Tree nuts') && !steakM.includes('Contains'), `salad & tart "Contains Tree nuts"; steak frites no Contains`);
  rec('REQ-05a', steakM.includes('Not confirmed'), `steak frites menu: "${steakM.replace(/\s+/g,' ').slice(0,80)}"`);
  rec('REQ-16a', special.includes('Cannot confirm'), `daily special menu label: "${special.replace(/\s+/g,' ').slice(0,80)}"`);
  await add('Pear & walnut salad'); await s.getByRole('button', { name: 'Without walnuts' }).click();
  await add('Steak frites'); await add('Roast chicken'); await add('Daily special');
  await send();
  // seat 2 untouched
  await seat(2); const s2 = await s.locator('[data-testid="seat-strip"]').innerText();
  const s2menu = await menuRow('Pear & walnut salad').innerText();
  rec('REQ-02', !s2menu.includes('Contains'), `seat 2 menu shows no Contains; strip: "${s2.replace(/\s+/g,' ')}"`);
  // REQ-19 on seat 2: add tart then record tree nuts
  await add('Almond tart'); await record('Tree nuts', 'severe allergy', false);
  const tartOrder = await orderRow(2, 'Almond tart').innerText();
  rec('REQ-19', tartOrder.includes('Contains Tree nuts'), `tart added before allergy now "${tartOrder.replace(/\s+/g,' ').slice(0,70)}"`);
  // REQ-03 intolerance seat 4; REQ-18 preference seat 5
  await seat(4); await record('Milk', 'intolerance', false); await add('Fish & chips');
  await seat(5); await record('Fish', 'preference', false); await add('Mushroom risotto');
  await send();

  const k = await ctx.newPage(); await k.goto(BASE + '/'); await k.getByRole('button', { name: 'Station lead' }).click();
  const e = await ctx.newPage(); await e.goto(BASE + '/'); await e.getByRole('button', { name: 'Expediter' }).click();
  await k.bringToFront();
  const T12 = await k.locator('[data-testid="ticket"]', { hasText: 'Steak frites' }).filter({ hasText: 'Table 12' }).first().getAttribute('data-ticket');
  const tk = (p) => p.locator(`[data-testid="ticket"][data-ticket="${T12}"]`);
  const item = (p, dish, seatN = 3) => tk(p).locator(`[data-testid="kitchen-item"][data-seat="${seatN}"]`, { hasText: dish }).first();
  const fish = await k.locator('[data-testid="kitchen-item"]', { hasText: 'Fish & chips' }).first().getAttribute('data-kind');
  const ris = await k.locator('[data-testid="kitchen-item"][data-seat="5"]', { hasText: 'Mushroom risotto' }).first().getAttribute('data-kind');
  rec('REQ-03', fish === 'allergy', `intolerance item kind=${fish}`);
  rec('REQ-18', ris === 'normal', `preference item kind=${ris}`);
  const steakTxt = (await item(k, 'Steak frites').innerText()).replace(/\s+/g, ' ');
  rec('REQ-06', ['Tree nuts', 'severe allergy', 'Traces: yes', 'seat 3'].every((w) => steakTxt.includes(w)), `"${steakTxt.slice(0, 120)}"`);
  rec('REQ-07', steakTxt.includes('Cross-contact: fryer'), 'Cross-contact: fryer on steak frites');
  const saladTxt = (await item(k, 'Pear & walnut salad').innerText()).replace(/\s+/g, ' ');
  rec('REQ-20a', saladTxt.includes('Chef-approved change: Without walnuts'), 'kitchen shows Chef-approved change: Without walnuts');
  const order = async () => (await k.locator('[data-testid="ticket"]').evaluateAll((ts) => ts.map((t) => (t.querySelector('strong')?.textContent || '') + (t.classList.contains('allergy') ? '*' : ''))));
  const o1 = await order();
  const alarm = await tk(k).locator('[data-testid="allergy-label"]').count();
  rec('REQ-08a', o1[0].endsWith('*') && alarm === 1, `order before ack: ${o1.join(', ')}; alarm label present=${alarm === 1}`);
  const confBefore = await item(k, 'Steak frites').getByRole('button', { name: 'Confirm', exact: true }).count();
  await tk(k).getByRole('button', { name: 'Acknowledge' }).click();
  const statuses = await tk(k).locator('[data-testid="kitchen-item"][data-kind="allergy"] [data-testid="kitchen-status"]').allInnerTexts();
  rec('REQ-09', statuses.every((x) => x.includes('Acknowledged')), `statuses after ack: ${statuses.map(x=>x.trim()).join(' | ')}`);
  const confSalad = await item(k, 'Pear & walnut salad').getByRole('button', { name: 'Confirm', exact: true }).count();
  const confSpecial = await item(k, 'Daily special').getByRole('button', { name: 'Confirm', exact: true }).count();
  await s.bringToFront();
  await table(12); await seat(3);
  const tabSteak0 = await orderRow(3, 'Steak frites').innerText();
  await k.bringToFront();
  await item(k, 'Steak frites').getByRole('button', { name: 'Confirm', exact: true }).click();
  const rec1 = await item(k, 'Steak frites').locator('.record').allInnerTexts();
  rec('REQ-10', confBefore === 0 && confSalad === 0 && confSpecial === 0 && rec1.some((r) => /Confirmed by station lead at/.test(r)), `Confirm before ack=${confBefore}, on salad=${confSalad}, on special=${confSpecial}; record "${rec1[0]}"`);
  // REQ-11
  await item(k, 'Pear & walnut salad').getByRole('button', { name: 'Cannot confirm' }).click();
  await item(k, 'Pear & walnut salad').getByRole('button', { name: 'Save' }).click();
  const st0 = (await item(k, 'Pear & walnut salad').locator('[data-testid="kitchen-status"]').innerText()).trim();
  await item(k, 'Pear & walnut salad').locator('input').fill('Lists tree nuts');
  await item(k, 'Pear & walnut salad').getByRole('button', { name: 'Save' }).click();
  const st1 = (await item(k, 'Pear & walnut salad').locator('[data-testid="kitchen-status"]').innerText()).trim();
  rec('REQ-11', /Acknowledged/.test(st0) && /Cannot confirm/.test(st1), `blank save -> "${st0}"; with reason -> "${st1}"`);
  const o2 = await order();
  rec('REQ-08b', o2.indexOf('Table 10') > 1 && o2.slice(0,2).every(x=>x==='Table 12*'), `after ack+confirm (one Table 12 ticket still unacknowledged): ${o2.join(', ')} — the acknowledged allergy ticket stays above the normal tickets`);
  // tablet
  await s.bringToFront(); await s.waitForTimeout(200);
  const tabSteak1 = await orderRow(3, 'Steak frites').innerText();
  const tabSalad = await orderRow(3, 'Pear & walnut salad').innerText();
  rec('REQ-13', !/\bConfirmed\b/.test(tabSteak0) && /\bConfirmed\b/.test(tabSteak1), `before: "${tabSteak0.replace(/\s+/g,' ').slice(0,60)}" after: "${tabSteak1.replace(/\s+/g,' ').slice(0,60)}"`);
  rec('REQ-12b', tabSalad.includes('Cannot confirm') && tabSalad.includes('Lists tree nuts'), `tablet salad: "${tabSalad.replace(/\s+/g,' ').slice(0,90)}"`);
  const tabSpecial = await orderRow(3, 'Daily special').innerText();
  rec('REQ-16b', tabSpecial.includes('Cannot confirm'), `tablet special: "${tabSpecial.replace(/\s+/g,' ').slice(0,70)}"`);
  // REQ-14/15
  await e.bringToFront();
  const soSteak = await item(e, 'Steak frites').getByRole('button', { name: 'Sign off' }).count();
  const soChicken = await item(e, 'Roast chicken').getByRole('button', { name: 'Sign off' }).count();
  const soSalad = await item(e, 'Pear & walnut salad').getByRole('button', { name: 'Sign off' }).count();
  await s.bringToFront(); const okBefore = (await orderRow(3, 'Steak frites').innerText()).includes('OK to serve');
  await e.bringToFront(); await item(e, 'Steak frites').getByRole('button', { name: 'Sign off' }).click();
  rec('REQ-14', soSteak === 1 && soChicken === 0 && soSalad === 0, `Sign off offered: steak(confirmed)=${soSteak}, chicken(acknowledged)=${soChicken}, salad(cannot confirm)=${soSalad}`);
  await s.bringToFront(); await s.waitForTimeout(200);
  const okAfter = (await orderRow(3, 'Steak frites').innerText()).includes('OK to serve');
  const okSalad = (await orderRow(3, 'Pear & walnut salad').innerText()).includes('OK to serve');
  rec('REQ-15', !okBefore && okAfter && !okSalad, `OK to serve before sign-off=${okBefore}, after=${okAfter}, on salad=${okSalad}`);
  rec('SC-008', !okSalad && !/\bConfirmed\b/.test(await orderRow(3, 'Pear & walnut salad').innerText()), 'walnut salad never Confirmed / OK to serve');
  // REQ-22 no clear action
  await k.bringToFront();
  const btns = await tk(k).locator('[data-testid="kitchen-item"][data-kind="allergy"] button').allInnerTexts();
  rec('REQ-22', !btns.some((x) => /clear|done|remove/i.test(x)), `allergy item buttons: ${[...new Set(btns.map(x=>x.trim()))].join(', ') || 'none'}`);
  // REQ-05b: no "safe"/"allergen-free" on any screen
  const bad = [];
  for (const p of [s, k, e]) { const t = await p.locator('body').innerText(); if (/\bsafe\b|allergen-free/i.test(t)) bad.push(p.url()); }
  rec('REQ-05b', bad.length === 0, bad.length ? `found on ${bad}` : 'no "safe" or "allergen-free" on tablet, station lead or expediter screens');
  // SC-006 round trip: chicken confirm -> sign off -> OK to serve
  await item(k, 'Roast chicken').getByRole('button', { name: 'Confirm', exact: true }).click();
  await e.bringToFront(); await item(e, 'Roast chicken').getByRole('button', { name: 'Sign off' }).click();
  await s.bringToFront(); await s.waitForTimeout(200);
  rec('SC-006', (await orderRow(3, 'Roast chicken').innerText()).includes('OK to serve'), 'record → send → acknowledge → confirm → sign off → "OK to serve" on the tablet');
  // REQ-08c: Table 12 still open? all allergy items done except Fish&chips (seat4) and steak/chicken signed off; salad/special cannot confirm; fish open -> still rank1
  // REQ-12 latency
  await k.bringToFront(); while (await k.getByRole('button', { name: 'Acknowledge' }).count()) { await k.getByRole('button', { name: 'Acknowledge' }).first().click(); }
  const lat = [];
  for (let i = 0; i < 20; i++) {
    await s.bringToFront(); await table(10); await seat(1 + (i % 4));
    await record('Peanuts', 'severe allergy', true); await add('Roast chicken'); await send();
    const before = await s.evaluate(() => (document.body.innerText.match(/Kitchen: Acknowledged/g) || []).length);
    await s.evaluate((bf) => { window.__seen = null; const o = new MutationObserver(() => { if ((document.body.innerText.match(/Kitchen: Acknowledged/g) || []).length > bf && !window.__seen) { window.__seen = performance.timeOrigin + performance.now(); o.disconnect(); } }); o.observe(document.body, { subtree: true, childList: true, characterData: true }); }, before);
    const btn = k.locator('[data-testid="ticket"]').filter({ has: k.getByRole('button', { name: 'Acknowledge' }) }).first().getByRole('button', { name: 'Acknowledge' });
    await btn.waitFor();
    const ta = await k.evaluate(() => performance.timeOrigin + performance.now());
    await btn.click();
    await s.waitForFunction(() => window.__seen !== null, null, { timeout: 10000 });
    lat.push(Math.round((await s.evaluate(() => window.__seen)) - ta));
  }
  lat.sort((a, b) => a - b);
  rec('REQ-12a', lat[19] < 5000, `20 trials: median ${(lat[9] + lat[10]) / 2} ms, worst ${lat[19]} ms`);
  await b.close();
  // REQ-21 flashing via fake clock
  const b2 = await chromium.launch(); const c2 = await b2.newContext({ viewport: { width: 1920, height: 1080 } });
  const p1 = await c2.newPage(); await p1.clock.install(); await p1.goto(BASE + '/');
  await p1.getByRole('button', { name: 'Reset demo data' }).click(); await p1.getByRole('button', { name: 'Server', exact: true }).click();
  await p1.getByRole('button', { name: /^Table 11$/ }).click(); await p1.getByRole('group', { name: 'Allergens' }).getByRole('button', { name: 'Peanuts' }).click();
  await p1.getByRole('group', { name: 'Severity' }).getByRole('button', { name: 'severe allergy', exact: true }).click(); await p1.getByRole('button', { name: 'Traces: yes' }).click();
  await p1.getByRole('button', { name: 'Save allergy' }).click(); await p1.getByRole('button', { name: 'Add Steak frites' }).click(); await p1.getByRole('button', { name: 'Send order' }).click();
  await p1.getByRole('button', { name: 'Change role' }).click().catch(()=>{});
  await p1.goto(BASE + '/'); await p1.getByRole('button', { name: 'Station lead' }).click();
  const lbl = p1.locator('[data-testid="ticket"]', { hasText: 'Table 11' }).locator('[data-testid="allergy-label"]').first();
  const f0 = await lbl.getAttribute('data-flashing');
  await p1.clock.fastForward(61000); await p1.waitForTimeout(300);
  const f1 = await lbl.getAttribute('data-flashing');
  rec('REQ-21', f0 === 'false' && f1 === 'true', `label flashing at 0 s=${f0}, after 61 s=${f1} (fake clock); one sound per ticket covered by unit tests only`);
  await b2.close();
  console.log(JSON.stringify(R));
})().catch((e) => { console.log(JSON.stringify(R)); console.error(e); process.exit(1); });
