import puppeteer from 'puppeteer';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74';

async function run() {
  console.log('Launching browser for Dark Drops verification...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 950 },
  });

  const page = await browser.newPage();

  // 1. Verify Homepage does NOT have #drops and flows cleanly
  console.log('1. Checking homepage...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 4200));

  // Scroll down past the clothing rack
  await page.evaluate(() => {
    const rack = document.getElementById('clothing-rack');
    rack?.scrollIntoView({ behavior: 'instant', block: 'end' });
  });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_dark_01_homepage_clean.png') });
  console.log('✓ Captured drops_dark_01_homepage_clean.png');

  // 2. Click DROPS in navbar
  console.log('2. Clicking DROPS in navbar to navigate to /drops...');
  const dropsNavLink = await page.$('a[href="/drops"]');
  if (dropsNavLink) {
    await dropsNavLink.click();
    await new Promise((r) => setTimeout(r, 1200));
  } else {
    await page.goto('http://localhost:5173/drops', { waitUntil: 'networkidle2' });
  }
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_dark_02_dedicated_page.png') });
  console.log('✓ Captured drops_dark_02_dedicated_page.png');

  // 3. Hover over a garment card in the dark collage
  console.log('3. Hovering garment in dark collage...');
  const card = await page.$('#drops [role="button"]');
  if (card) {
    const box = await card.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 800));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_dark_03_card_hover.png') });
      console.log('✓ Captured drops_dark_03_card_hover.png');

      // 4. Click garment card to open dark & red ProductQuickView modal
      console.log('4. Opening ProductQuickView modal...');
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 1000));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_dark_04_quick_view_modal.png') });
      console.log('✓ Captured drops_dark_04_quick_view_modal.png');

      // 5. Click zoom icon to inspect lightbox
      console.log('5. Opening lightbox zoom...');
      const zoomBtn = await page.$('button[title="Inspect high-resolution image"]');
      if (zoomBtn) {
        await zoomBtn.click();
        await new Promise((r) => setTimeout(r, 800));
        await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_dark_05_image_zoom.png') });
        console.log('✓ Captured drops_dark_05_image_zoom.png');

        // Close zoom with Escape
        await page.keyboard.press('Escape');
        await new Promise((r) => setTimeout(r, 500));
      }

      // Close modal with Escape
      await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  await browser.close();
  console.log('Dark Drops verification suite completed successfully!');
}

run().catch((err) => {
  console.error('Error in verification:', err);
  process.exit(1);
});
