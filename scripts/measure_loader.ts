import puppeteer from 'puppeteer';

async function measureLoader() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });

  // Measure every 500ms
  for (let t = 0; t <= 7000; t += 500) {
    await new Promise((r) => setTimeout(r, 500));
    const state = await page.evaluate(() => {
      const el = document.elementFromPoint(500, 500);
      return {
        scrollY: window.scrollY,
        overflow: document.body.style.overflow,
        overflowY: document.body.style.overflowY,
        element: el?.className?.slice(0, 40),
      };
    });
    console.log(`t = ${t + 500}ms:`, state);
  }

  await browser.close();
}

measureLoader().catch(console.error);
