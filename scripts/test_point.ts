import puppeteer from 'puppeteer';

async function testElementAtPoint() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });

  // Wait 4 seconds for loader
  await new Promise((r) => setTimeout(r, 4500));

  const pointInfo = await page.evaluate(() => {
    const el = document.elementFromPoint(500, 500);
    const bodyStyle = document.body.getAttribute('style') || '';
    const bodyComputed = getComputedStyle(document.body).overflow;
    const htmlComputed = getComputedStyle(document.documentElement).overflow;
    return {
      elementTag: el?.tagName,
      elementClass: el?.className,
      bodyStyle,
      bodyComputed,
      htmlComputed,
    };
  });
  console.log('Element at (500, 500) after 4.5s:', pointInfo);

  await browser.close();
}

testElementAtPoint().catch(console.error);
