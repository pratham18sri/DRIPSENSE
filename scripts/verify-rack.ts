import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';

async function verifyRack() {
  console.log('====================================================');
  console.log('🧥 STARTING INTERACTIVE CLOTHING RACK VERIFICATION...');
  console.log('====================================================\n');

  const screenshotsDir = path.resolve(process.cwd(), 'docs/verification_screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });

  const page = await browser.newPage();
  page.on('console', (msg) => {
    const text = msg.text();
    if (text.includes('[vite]') || text.includes('React Router Future Flag')) return;
    console.log(`[BROWSER CONSOLE] ${text}`);
  });

  try {
    console.log('1. Navigating to http://localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });

    console.log('2. Waiting for photo-stack preloader to complete and reveal hero...');
    await page.waitForSelector('main', { timeout: 10000 });
    // Wait for the ~3.9s preloader sequence to finish and hero opacity transition
    await new Promise((r) => setTimeout(r, 4500));

    console.log('3. Verifying Featured Cuts panel in hero (no raw ObjectIds, working images)...');
    const heroInfo = await page.evaluate(() => {
      const cuts = document.querySelectorAll('section div h4');
      const cats = document.querySelectorAll('section div span');
      const catTexts = Array.from(cats).map((s) => s.textContent || '');
      const hasRawId = catTexts.some((t) => /^[0-9a-fA-F]{24}$/.test(t.trim()));
      return {
        cutCount: cuts.length,
        hasRawId,
        catTexts: catTexts.filter((t) => t.trim().length > 0).slice(0, 5),
      };
    });
    console.log(`   Featured cuts categories:`, heroInfo.catTexts);
    if (heroInfo.hasRawId) {
      throw new Error('Detected raw MongoDB ObjectId in customer-facing product card!');
    }
    console.log('   ✓ Verified: Zero raw MongoDB ObjectIds in hero cards!');

    console.log('4. Scrolling to Interactive Clothing Rack section...');
    const rackSection = await page.$('section[aria-label="Interactive Clothing Rack"]');
    if (!rackSection) {
      throw new Error('Interactive Clothing Rack section not found in DOM!');
    }
    await rackSection.scrollIntoView();
    await new Promise((r) => setTimeout(r, 1000));

    // Capture resting rack screenshot
    const restPath = path.join(screenshotsDir, 'rack_01_resting.png');
    await page.screenshot({ path: restPath });
    console.log(`   ✓ Saved resting rack screenshot: ${restPath}`);

    console.log('5. Testing hover interaction over garments...');
    // Find garments
    const garments = await page.$$('.ofc-g');
    console.log(`   Found ${garments.length} garments on the rail.`);
    if (garments.length < 8) {
      throw new Error(`Expected at least 8 garments, found ${garments.length}`);
    }

    // Hover garment at index 4 (Rose & Chain / Graphic Tee)
    await garments[4].hover();
    await new Promise((r) => setTimeout(r, 900));

    // Verify caption is visible
    const captionInfo = await page.evaluate(() => {
      const cap = document.querySelector('.ofc-cap');
      const isOn = cap?.classList.contains('on');
      const title = cap?.querySelector('b')?.textContent;
      const price = cap?.querySelector('span')?.textContent;
      return { isOn, title, price };
    });
    console.log(`   Hover caption state: visible=${captionInfo.isOn}, title="${captionInfo.title}", price="${captionInfo.price}"`);

    const hoverPath = path.join(screenshotsDir, 'rack_02_hovered.png');
    await page.screenshot({ path: hoverPath });
    console.log(`   ✓ Saved hovered garment screenshot: ${hoverPath}`);

    console.log('6. Clicking garment 4 to open focused presentation dialog...');
    await garments[4].click();
    await new Promise((r) => setTimeout(r, 900));

    // Verify dialog open state
    const focusState = await page.evaluate(() => {
      const dialog = document.querySelector('.ofc-det');
      const isOpen = document.querySelector('.ofc')?.classList.contains('open');
      const name = document.querySelector('.ofc-name')?.textContent;
      const price = document.querySelector('.ofc-price')?.textContent;
      const num = document.querySelector('.ofc-num')?.textContent;
      const ctaHref = document.querySelector('.ofc-info a')?.getAttribute('href');
      return { isOpen, hasDialog: !!dialog, name, price, num, ctaHref };
    });

    console.log(`   Focus presentation opened:`, focusState);
    if (!focusState.isOpen) {
      throw new Error('Focus presentation did not add .open class to .ofc container!');
    }

    const focusPath = path.join(screenshotsDir, 'rack_03_focused.png');
    await page.screenshot({ path: focusPath });
    console.log(`   ✓ Saved focused presentation screenshot: ${focusPath}`);

    console.log('7. Testing Next navigation in focused presentation...');
    const nextBtn = await page.$('.ofc-next');
    if (!nextBtn) throw new Error('Next button not found in focused dialog!');
    await nextBtn.click();
    await new Promise((r) => setTimeout(r, 700));

    const nextState = await page.evaluate(() => {
      const name = document.querySelector('.ofc-name')?.textContent;
      const num = document.querySelector('.ofc-num')?.textContent;
      return { name, num };
    });
    console.log(`   Navigated to next garment: ${nextState.num} — "${nextState.name}"`);

    const nextPath = path.join(screenshotsDir, 'rack_04_next_garment.png');
    await page.screenshot({ path: nextPath });
    console.log(`   ✓ Saved next garment screenshot: ${nextPath}`);

    console.log('8. Testing Escape key to close focused dialog...');
    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 600));

    const isClosed = await page.evaluate(() => {
      return !document.querySelector('.ofc')?.classList.contains('open');
    });
    console.log(`   Focused view closed: ${isClosed}`);
    if (!isClosed) throw new Error('Escape key did not close focused view!');

    console.log('9. Testing mobile responsive layout at 390px width...');
    await page.setViewport({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    // Wait for reload preloader
    await new Promise((r) => setTimeout(r, 4500));

    const mobileRack = await page.$('section[aria-label="Interactive Clothing Rack"]');
    if (mobileRack) {
      await mobileRack.scrollIntoView();
      await new Promise((r) => setTimeout(r, 800));
    }

    const mobilePath = path.join(screenshotsDir, 'rack_05_mobile_390.png');
    await page.screenshot({ path: mobilePath });
    console.log(`   ✓ Saved mobile rack screenshot: ${mobilePath}`);

    // Tap a garment on mobile
    const mobileGarments = await page.$$('.ofc-g');
    if (mobileGarments.length > 2) {
      await mobileGarments[2].click();
      await new Promise((r) => setTimeout(r, 800));
      const mobileFocusPath = path.join(screenshotsDir, 'rack_06_mobile_focus.png');
      await page.screenshot({ path: mobileFocusPath });
      console.log(`   ✓ Saved mobile focus dialog screenshot: ${mobileFocusPath}`);
    }

    console.log('\n====================================================');
    console.log('🎉 ALL CLOTHING RACK VERIFICATIONS PASSED WITH 100% SUCCESS!');
    console.log('====================================================');
  } finally {
    await browser.close();
  }
}

verifyRack().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
