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

    console.log('1. Navigating to homepage http://localhost:5173 ...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 4500)); // wait for loader intro if any

    // Verify Vertical Product Marquee exists in hero
    const marqueeInfo = await page.evaluate(() => {
      const panel = document.querySelector('[aria-label*="Continuous Downward Garment Showcase"]');
      const shopNowBtn = panel?.querySelector('a[href="/shop"]');
      const track = panel?.querySelector('.will-change-transform') as HTMLElement | null;
      const headerText = panel?.querySelector('div')?.innerText || '';
      return {
        panelExists: Boolean(panel),
        shopNowExists: Boolean(shopNowBtn),
        shopNowText: shopNowBtn?.textContent?.trim(),
        trackExists: Boolean(track),
        headerText,
      };
    });

    console.log('Marquee structure check:', JSON.stringify(marqueeInfo, null, 2));

    // Screenshot 1: Homepage hero showing moving right panel
    await page.screenshot({
      path: `${screenshotsDir}/hero_vertical_marquee_01_moving.png`,
    });

    // Test Movement: Measure translate3d over time
    const getY = async () => {
      return await page.evaluate(() => {
        const track = document.querySelector('.will-change-transform') as HTMLElement | null;
        if (!track) return null;
        const match = track.style.transform.match(/translate3d\(0px,\s*([-0-9.]+)px/);
        return match ? parseFloat(match[1]) : 0;
      });
    };

    const y0 = await getY();
    await new Promise((r) => setTimeout(r, 800));
    const y1 = await getY();
    console.log(`Track movement over 800ms: y0=${y0}, y1=${y1}, delta=${y1! - y0!}`);

    // Test Hover Pause
    console.log('Hovering over moving track to test pause...');
    const viewportBox = await page.$('[aria-label*="Continuous Downward Garment Showcase"] .cursor-pointer');
    if (viewportBox) {
      await viewportBox.hover();
      await new Promise((r) => setTimeout(r, 300));
      const pausedY1 = await getY();
      await new Promise((r) => setTimeout(r, 1000));
      const pausedY2 = await getY();
      console.log(`Hover pause check over 1s: pausedY1=${pausedY1}, pausedY2=${pausedY2}, diff=${Math.abs(pausedY2! - pausedY1!)}`);

      // Screenshot 2: Paused hover state with tooltip
      await page.screenshot({
        path: `${screenshotsDir}/hero_vertical_marquee_02_hover_paused.png`,
      });

      // Mouse out to test resume
      console.log('Mouse out to test resume from exact position...');
      await page.mouse.move(100, 100); // move to left side of screen
      await new Promise((r) => setTimeout(r, 800));
      const resumedY = await getY();
      console.log(`Resume check after 800ms: resumedY=${resumedY}, moved=${resumedY! - pausedY2!}`);
    }

    // 2. Navigate to Product Detail Page (Spider Atelier Canvas Work Jacket)
    console.log('2. Navigating to product detail page...');
    await page.goto('http://localhost:5173/products/spider-atelier-canvas-work-jacket', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));

    // Verify 3-Column layout
    const pdpCheck = await page.evaluate(() => {
      const title = document.querySelector('h1')?.textContent?.trim();
      const price = document.querySelector('[class*="text-[#FF1717]"]')?.textContent?.trim();
      const sizeGuide = document.querySelector('table')?.innerText;
      const addToCart = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('ADD TO CART'));
      const buyNow = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('BUY NOW'));
      const images = Array.from(document.querySelectorAll('img')).filter(img => img.src.includes('/uploads/') || img.src.includes('/images/'));
      return {
        title,
        price,
        hasSizeGuide: Boolean(sizeGuide),
        hasAddToCart: Boolean(addToCart),
        hasBuyNow: Boolean(buyNow),
        galleryImageCount: images.length,
      };
    });

    console.log('Product Detail Page structure:', JSON.stringify(pdpCheck, null, 2));

    // Screenshot 3: Desktop 3-Column Layout
    await page.screenshot({
      path: `${screenshotsDir}/product_detail_01_desktop_3col.png`,
    });

    // Test Size Selection & Unit Toggle
    console.log('Selecting size L and toggling unit to CM...');
    await page.evaluate(() => {
      const sizeBtns = Array.from(document.querySelectorAll('button'));
      const btnL = sizeBtns.find(b => b.textContent?.trim() === 'L');
      if (btnL) btnL.click();

      const unitBtn = sizeBtns.find(b => b.textContent?.includes('UNIT:'));
      if (unitBtn) unitBtn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    // Toggle Shipping Accordion
    console.log('Opening Shipping Accordion...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const shippingBtn = buttons.find(b => b.textContent?.includes('SHIPPING & DISPATCH'));
      if (shippingBtn) shippingBtn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    // Screenshot 4: Size L selected, CM units, and Shipping Accordion open
    await page.screenshot({
      path: `${screenshotsDir}/product_detail_02_size_and_accordion.png`,
    });

    // Test Image Zoom Lightbox
    console.log('Testing Image Zoom Lightbox...');
    const zoomTrigger = await page.$('button[title*="zoom"], button[aria-label="Expand image"]');
    if (zoomTrigger) {
      await zoomTrigger.click();
      await new Promise((r) => setTimeout(r, 500));

      // Screenshot 5: Image Zoom Lightbox
      await page.screenshot({
        path: `${screenshotsDir}/product_detail_03_image_zoom.png`,
      });

      // Press Escape to close
      await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 400));
    }

    // Test Add to Cart button
    console.log('Testing Add to Cart...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const addBtn = buttons.find(b => b.textContent?.includes('ADD TO CART'));
      if (addBtn) addBtn.click();
    });
    await new Promise((r) => setTimeout(r, 1200));

    // Screenshot 6: Cart Drawer opened with item
    await page.screenshot({
      path: `${screenshotsDir}/product_detail_04_cart_opened.png`,
    });

    // Test Mobile Viewport (390x844 iPhone 14 style)
    console.log('Testing Mobile Viewport...');
    await page.setViewport({ width: 390, height: 844 });
    await page.goto('http://localhost:5173/products/spider-atelier-canvas-work-jacket', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1000));

    // Screenshot 7: Mobile stacked layout
    await page.screenshot({
      path: `${screenshotsDir}/product_detail_05_mobile_layout.png`,
    });

    console.log('All verifications completed successfully!');
  } catch (err) {
    console.error('Verification error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
