const { chromium } = require('/tmp/pw/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BASE || 'https://after-hours-ten-zeta.vercel.app';
const OUT = __dirname;
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } },
  });
  await context.addInitScript(() => {
    const style = document.createElement('style');
    style.textContent = `#__cursor{position:fixed;left:0;top:0;width:20px;height:20px;border:2px solid #1f5a3d;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%);transition:transform .05s linear,width .12s,height .12s,background .12s}#__cursor.click{width:30px;height:30px;background:rgba(31,90,61,.3)}#__cursor::after{content:'';position:absolute;inset:6px;border-radius:50%;background:#1f5a3d}body{caret-color:transparent}`;
    document.addEventListener('DOMContentLoaded', () => {
      document.head.appendChild(style);
      const c = document.createElement('div'); c.id = '__cursor'; document.body.appendChild(c);
      const set = (x, y) => { c.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; };
      set(innerWidth / 2, innerHeight / 2);
      addEventListener('mousemove', (e) => set(e.clientX, e.clientY), true);
      addEventListener('mousedown', () => c.classList.add('click'), true);
      addEventListener('mouseup', () => setTimeout(() => c.classList.remove('click'), 120), true);
    });
  });
  await context.addInitScript(() => {
    const address = '11111111111111111111111111111111';
    const pk = { toString: () => address, toBase58: () => address };
    const provider = {
      isPhantom: true, publicKey: pk,
      connect: async () => ({ publicKey: pk }),
      disconnect: async () => {}, on: () => {}, off: () => {},
      signAndSendTransaction: async () => ({ signature: 'mock' }),
    };
    window.phantom = { solana: provider };
    window.solana = provider;
  });
  const page = await context.newPage();
  const wait = (ms) => page.waitForTimeout(ms);
  const hover = async (loc) => { try { await loc.hover({ timeout: 4000 }); } catch {} };
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await wait(2500);
  await hover(page.locator('.proof'));
  await wait(13000);
  await page.locator('#stocks').scrollIntoViewIfNeeded();
  await wait(1500);
  await page.locator('#all-stocks').scrollIntoViewIfNeeded();
  await wait(14000);
  await page.locator('#site-search').scrollIntoViewIfNeeded();
  await page.locator('#site-search').click();
  await page.locator('#site-search').pressSequentially('NVDA', { delay: 120 });
  await wait(1200);
  await page.locator('#search-list [role="option"]').first().click();
  await wait(5000);
  await hover(page.locator('.chart-panel'));
  await page.locator('select').first().selectOption('EUR');
  await wait(1200);
  await page.locator('select').first().selectOption('USD');
  await wait(800);
  await hover(page.locator('.venue-table'));
  await wait(1200);
  await page.locator('.venue-table tbody tr', { hasText: 'Ondo' }).first().getByRole('button').click();
  await wait(3500);
  await page.locator('.venue-table tbody tr', { hasText: 'Backpack' }).first().getByRole('button').click();
  await wait(1200);
  await page.locator('#buy').scrollIntoViewIfNeeded();
  await wait(1000);
  await page.locator('#buy input').first().fill('50');
  await wait(5000);
  await page.getByRole('button', { name: /Connect wallet/i }).first().click();
  await wait(800);
  await page.getByRole('button', { name: /WalletConnect/ }).first().click();
  await wait(4000);
  await page.keyboard.press('Escape');
  await wait(800);
  await page.getByRole('button', { name: /Connect wallet/i }).first().click();
  await wait(600);
  await page.getByRole('button', { name: /Phantom/ }).first().click();
  await wait(1500);
  await hover(page.locator('#buy'));
  await wait(3000);
  await page.evaluate(() => localStorage.removeItem('ah.wallet'));
  await page.goto(BASE + '/portfolio', { waitUntil: 'domcontentloaded' });
  await wait(1800);
  const portfolioConnect = page.getByRole('button', { name: /Connect wallet/i }).first();
  if (await portfolioConnect.count()) {
    await portfolioConnect.click();
    await wait(700);
    await page.getByRole('button', { name: /Phantom/ }).first().click();
  }
  await wait(8000);
  await wait(3000);
  await page.goto(BASE + '/how-it-works', { waitUntil: 'domcontentloaded' });
  await wait(1200);
  await page.locator('.data-row').first().scrollIntoViewIfNeeded();
  await wait(3000);
  await page.locator('details').first().locator('summary').click();
  await wait(2500);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await wait(1500);
  await hover(page.locator('.proof'));
  await wait(5000);
  const video = page.video();
  await context.close();
  const p = await video.path();
  fs.copyFileSync(p, path.join(OUT, 'raw.webm'));
  console.log('raw', path.join(OUT, 'raw.webm'), fs.statSync(path.join(OUT, 'raw.webm')).size);
  await browser.close();
})();
