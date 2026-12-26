import puppeteer from 'puppeteer';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74';

async function run() {
  console.log('Launching browser for Drip sense verification...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });

  const page = await browser.newPage();

  // 1. Preloader screenshot
  console.log('1. Capturing preloader...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_preloader.png') });

  // Wait for loader to complete and hero to settle
  console.log('Waiting for hero to settle...');
  await new Promise((r) => setTimeout(r, 4200));

  // 2. Hero desktop view
  console.log('2. Capturing hero desktop...');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_hero_desktop.png') });

  // 3. Shop dropdown click
  console.log('3. Capturing navbar shop dropdown...');
  const shopButton = await page.$('button[aria-controls="shop-dropdown"]');
  if (shopButton) {
    await shopButton.click();
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_navbar_shop_dropdown.png') });
    // Click again to close
    await shopButton.click();
    await new Promise((r) => setTimeout(r, 300));
  }

  // 4. Scroll to enlarged clothing rack
  console.log('4. Scrolling to enlarged clothing rack...');
  await page.evaluate(() => {
    const rack = document.getElementById('clothing-rack');
    rack?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_enlarged_rack.png') });

  // 5. Hover on garment in rack
  console.log('5. Hovering garment in rack...');
  const garmentCard = await page.$('[data-rack-index="1"]');
  if (garmentCard) {
    const box = await garmentCard.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 600));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_rack_hover.png') });

      // 6. Click to open focused presentation modal
      console.log('6. Opening rack focused modal...');
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 800));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_rack_focus_modal.png') });

      // Close modal
      const closeBtn = await page.$('button[aria-label="Close presentation"]');
      if (closeBtn) await closeBtn.click();
      else await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  // 7. Shop catalog
  console.log('7. Capturing shop catalog...');
  await page.goto('http://localhost:5173/shop', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_shop_catalog.png') });

  // 8. Product Detail Page
  console.log('8. Capturing product detail page...');
  await page.goto('http://localhost:5173/product/spider-leather-moto-jacket', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_product_detail.png') });

  // 9. Owner Login Page
  console.log('9. Capturing owner login page...');
  await page.goto('http://localhost:5173/owner/login', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drip_sense_owner_login.png') });

  await browser.close();
  console.log('All verification screenshots successfully captured!');
}

run().catch((err) => {
  console.error('Error during verification:', err);
  process.exit(1);
});
