import puppeteer from 'puppeteer';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74';

async function run() {
  console.log('Launching browser to verify interactive Drops section...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 950 },
  });

  const page = await browser.newPage();

  // 1. Navigate to homepage and wait for intro
  console.log('1. Navigating to homepage...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 4200));

  // 2. Scroll directly to #drops section
  console.log('2. Scrolling to #drops section...');
  await page.evaluate(() => {
    const drops = document.getElementById('drops');
    drops?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_01_floating_collage.png') });
  console.log('✓ Captured drops_01_floating_collage.png');

  // 3. Hover over a garment in the collage (e.g. centerpiece or card 0)
  console.log('3. Hovering over garment in collage...');
  const card = await page.$('#drops [role="button"]');
  if (card) {
    const box = await card.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 700));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_02_card_hover.png') });
      console.log('✓ Captured drops_02_card_hover.png');

      // 4. Click garment card to open ProductQuickView modal
      console.log('4. Clicking card to open ProductQuickView...');
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 1000));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_03_quick_view_modal.png') });
      console.log('✓ Captured drops_03_quick_view_modal.png');

      // 5. Open Image Zoom Lightbox
      console.log('5. Opening Image Zoom Lightbox...');
      const zoomBtn = await page.$('button[title="Inspect high-resolution image"]');
      if (zoomBtn) {
        await zoomBtn.click();
        await new Promise((r) => setTimeout(r, 800));
        await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_04_image_zoom_lightbox.png') });
        console.log('✓ Captured drops_04_image_zoom_lightbox.png');

        // Close image zoom with Escape key
        await page.keyboard.press('Escape');
        await new Promise((r) => setTimeout(r, 600));
      }

      // 6. Select a size (e.g. 'M' or 'L')
      console.log('6. Selecting size and adding to cart...');
      const sizeBtns = await page.$$('button[aria-label^="Size"]');
      if (sizeBtns.length > 0) {
        // Click second size
        await sizeBtns[Math.min(1, sizeBtns.length - 1)].click();
        await new Promise((r) => setTimeout(r, 400));
      }

      // Click Add to Cart
      const clicked = await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find((b) => b.textContent && b.textContent.includes('ADD TO CART'));
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      });

      if (clicked) {
        await new Promise((r) => setTimeout(r, 1200));
        await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_05_added_to_cart_state.png') });
        console.log('✓ Captured drops_05_added_to_cart_state.png');
      }

      // Close modal
      const closeBtn = await page.$('button[title="Close Quick View [ESC]"]');
      if (closeBtn) await closeBtn.click();
      else await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 600));
    }
  }

  // 7. Test /drops page
  console.log('7. Navigating to /drops page...');
  await page.goto('http://localhost:5173/drops', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drops_06_dedicated_page.png') });
  console.log('✓ Captured drops_06_dedicated_page.png');

  await browser.close();
  console.log('All Drops verification screenshots completed successfully!');
}

run().catch((err) => {
  console.error('Error in verification:', err);
  process.exit(1);
});
