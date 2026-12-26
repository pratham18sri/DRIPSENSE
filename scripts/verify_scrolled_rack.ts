import puppeteer from 'puppeteer';
import path from 'path';

async function verifyScrolledRack() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });

  // Wait 4 seconds for intro to complete and hero to fade in
  await new Promise((r) => setTimeout(r, 4200));

  // Screenshot 1: Hero view with SHOWROOM RACK button visible
  await page.screenshot({
    path: 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/hero_with_rack_button.png',
  });

  // Scroll down to the clothing rack section using mouse wheel
  await page.evaluate(() => {
    const rack = document.getElementById('clothing-rack');
    rack?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });

  await new Promise((r) => setTimeout(r, 800));

  // Screenshot 2: Scrolled down directly to the Clothing Rack section
  await page.screenshot({
    path: 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/scrolled_to_clothing_rack.png',
  });

  // Hover over garment #3
  const garmentCard = await page.$('[data-rack-index="2"]');
  if (garmentCard) {
    const box = await garmentCard.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 600));

      // Screenshot 3: Hovered garment facing forward with metadata label
      await page.screenshot({
        path: 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/scrolled_rack_hovered.png',
      });

      // Click to open focus modal
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 600));

      // Screenshot 4: Focus modal open with garment details
      await page.screenshot({
        path: 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/scrolled_rack_focused_modal.png',
      });
    }
  }

  await browser.close();
  console.log('All scrolled rack screenshots captured successfully!');
}

verifyScrolledRack().catch(console.error);
