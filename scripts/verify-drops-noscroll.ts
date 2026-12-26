import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    console.log('Navigating to http://localhost:5173/drops ...');
    await page.goto('http://localhost:5173/drops', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));

    // 1. Check Scroll Height vs Client Height
    const scrollInfo = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const dropsContainer = document.querySelector('#drops');
      return {
        windowHeight: window.innerHeight,
        docScrollHeight: doc.scrollHeight,
        docClientHeight: doc.clientHeight,
        bodyScrollHeight: body.scrollHeight,
        bodyClientHeight: body.clientHeight,
        dropsScrollHeight: dropsContainer ? dropsContainer.scrollHeight : 0,
        dropsClientHeight: dropsContainer ? dropsContainer.clientHeight : 0,
        isScrollable: doc.scrollHeight > doc.clientHeight + 5 || body.scrollHeight > body.clientHeight + 5,
      };
    });

    console.log('Scroll metrics:', JSON.stringify(scrollInfo, null, 2));

    // 2. Check that clutter text is GONE
    const textCheck = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      return {
        hasLatestDropsHeader: bodyText.includes('OFFICIAL ATELIER DROPS // 2026 ARCHIVE'),
        hasArchiveParagraph: bodyText.includes('LIMITED EDITION ARCHIVE CAPSULES CRAFTED FROM UNCOMPROMISING'),
        hasExploreCatalogLink: bodyText.includes('EXPLORE FULL STREETWEAR CATALOG'),
        hasCuratedCapsules: bodyText.includes('curated CAPSULES') || bodyText.includes('CURATED CAPSULES'),
        hasAutumnEquinox: bodyText.includes('AUTUMN EQUINOX'),
        hasFloatingCaption: bodyText.includes('HOVER ANY GARMENT TO INSPECT'),
      };
    });

    console.log('Text check metrics:', JSON.stringify(textCheck, null, 2));

    // Take screenshot 1: Fullscreen dedicated drops page (no scrollbar, centered cards)
    await page.screenshot({
      path: 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/drops_noscroll_01_fullscreen.png',
    });

    // 3. Hover over a garment card
    console.log('Hovering a garment card...');
    const cardSelector = 'div[role="button"][tabindex="0"]';
    await page.waitForSelector(cardSelector, { timeout: 5000 });
    const cards = await page.$$(cardSelector);
    if (cards.length > 0) {
      await cards[0].hover();
      await new Promise((r) => setTimeout(r, 600));

      await page.screenshot({
        path: 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/drops_noscroll_02_hover.png',
      });

      // 4. Click the card to open Quick View modal
      console.log('Clicking card to open Quick View modal...');
      await cards[0].click();
      await new Promise((r) => setTimeout(r, 800));

      await page.screenshot({
        path: 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/drops_noscroll_03_quick_view.png',
      });
    }

    console.log('Verification completed successfully!');
  } catch (err) {
    console.error('Verification error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();

