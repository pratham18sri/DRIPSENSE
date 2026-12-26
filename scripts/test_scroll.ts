import puppeteer from 'puppeteer';

async function checkScroll() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });

  // Check overflow styles immediately
  const immediate = await page.evaluate(() => {
    return {
      bodyOverflow: document.body.style.overflow,
      bodyOverflowY: document.body.style.overflowY,
      computedBodyOverflowY: getComputedStyle(document.body).overflowY,
      htmlOverflowY: getComputedStyle(document.documentElement).overflowY,
      scrollY: window.scrollY,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
    };
  });
  console.log('Immediate on load:', immediate);

  // Wait 5 seconds for loader to finish
  await new Promise((r) => setTimeout(r, 5000));

  const after5s = await page.evaluate(() => {
    return {
      bodyOverflow: document.body.style.overflow,
      bodyOverflowY: document.body.style.overflowY,
      computedBodyOverflowY: getComputedStyle(document.body).overflowY,
      htmlOverflowY: getComputedStyle(document.documentElement).overflowY,
      scrollY: window.scrollY,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
    };
  });
  console.log('After 5s (loader finished):', after5s);

  // Test scrollBy
  await page.evaluate(() => window.scrollBy(0, 500));
  const afterScroll = await page.evaluate(() => window.scrollY);
  console.log('ScrollY after window.scrollBy(0, 500):', afterScroll);

  // Test mouse wheel scroll
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise((r) => setTimeout(r, 500));
  const afterWheel = await page.evaluate(() => window.scrollY);
  console.log('ScrollY after mouse wheel:', afterWheel);

  await browser.close();
}

checkScroll().catch(console.error);
