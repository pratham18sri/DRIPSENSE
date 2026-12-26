import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const screenshotsDir = 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74';

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    console.log('1. Navigating to http://localhost:5173/new ...');
    await page.goto('http://localhost:5173/new', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2000));

    // Verify Page Header Copy & Structure
    const headerCheck = await page.evaluate(() => {
      const h1 = document.querySelector('h1')?.textContent?.trim();
      const bodyText = document.body.innerText;
      return {
        h1,
        hasDripSenseLabel: bodyText.includes('DRIP SENSE / NEW ARRIVALS'),
        hasFreshOffLine: bodyText.includes('FRESH OFF THE LINE'),
        hasRotationCopy: bodyText.includes('New pieces. Your next rotation.'),
      };
    });

    console.log('Header copy check:', JSON.stringify(headerCheck, null, 2));

    // Verify Hanging Gallery Elements (String, Clips, Cards)
    const galleryCheck = await page.evaluate(() => {
      const svgString = document.querySelector('svg path[stroke="#DCDAD0"]');
      const cards = Array.from(document.querySelectorAll('a[aria-label*="New arrival"]'));
      const clips = Array.from(document.querySelectorAll('svg line[x1="8"]')); // binder clips

      return {
        hasSvgString: Boolean(svgString),
        cardCount: cards.length,
        clipCount: clips.length,
        cardLabels: cards.map((c) => c.getAttribute('aria-label')),
      };
    });

    console.log('Gallery check:', JSON.stringify(galleryCheck, null, 2));

    // Screenshot 1: Desktop Hanging Photo Gallery (Idle Resting State)
    await page.screenshot({
      path: `${screenshotsDir}/new_arrivals_01_hanging_gallery_desktop.png`,
    });

    // Test Hover & Swing Effect on Card 1 (mid-left) and Card 0 (far-left)
    const cardLinks = await page.$$('a[aria-label*="New arrival"]');
    if (cardLinks.length > 0) {
      console.log('Hovering over card 0 to test swing & enlargement...');
      await cardLinks[0].hover();
      await new Promise((r) => setTimeout(r, 600));

      // Measure transform on card 0
      const hoverMetrics = await page.evaluate(() => {
        const firstCardBody = document.querySelector('a[aria-label*="New arrival"]')?.parentElement;
        const transform = firstCardBody ? window.getComputedStyle(firstCardBody).transform : '';
        const zIndex = firstCardBody?.parentElement ? window.getComputedStyle(firstCardBody.parentElement).zIndex : '';
        const captionPill = document.querySelector('.rounded-full.bg-\\[\\#121212\\]\\/90')?.textContent?.trim();
        return {
          transform,
          zIndex,
          captionPill,
        };
      });

      console.log('Hover metrics on Card 0:', JSON.stringify(hoverMetrics, null, 2));

      // Screenshot 2: Card Hovered & Enlarged with Swing & Status Pill
      await page.screenshot({
        path: `${screenshotsDir}/new_arrivals_02_card_hover_swing.png`,
      });

      // Mouse out
      await page.mouse.move(50, 50);
      await new Promise((r) => setTimeout(r, 600));
    }

    // Scroll to Catalog Grid below
    console.log('Scrolling down to catalog grid...');
    await page.evaluate(() => {
      document.getElementById('catalog-grid')?.scrollIntoView();
    });
    await new Promise((r) => setTimeout(r, 800));

    // Screenshot 3: Catalog grid with remaining new arrivals
    await page.screenshot({
      path: `${screenshotsDir}/new_arrivals_03_catalog_grid.png`,
    });

    // Test Mobile Viewport (390x844)
    console.log('Testing Mobile Viewport (390x844)...');
    await page.setViewport({ width: 390, height: 844 });
    await page.goto('http://localhost:5173/new', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));

    // Screenshot 4: Mobile Hanging Gallery with navigation arrows
    await page.screenshot({
      path: `${screenshotsDir}/new_arrivals_04_mobile_hanging_gallery.png`,
    });

    // Test mobile next button
    console.log('Clicking mobile next button...');
    const nextBtn = await page.$('button[aria-label="Next new arrivals"]');
    if (nextBtn) {
      await nextBtn.click();
      await new Promise((r) => setTimeout(r, 500));
      await page.screenshot({
        path: `${screenshotsDir}/new_arrivals_05_mobile_paginated.png`,
      });
    }

    console.log('All hanging gallery verifications completed successfully!');
  } catch (err) {
    console.error('Verification error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
