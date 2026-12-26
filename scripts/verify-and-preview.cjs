const puppeteer = require('puppeteer');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74';

async function run() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  try {
    // 1. Owner Login
    console.log('1. Navigating to Owner Login http://localhost:5173/owner/login ...');
    await page.goto('http://localhost:5173/owner/login', { waitUntil: 'networkidle2' });
    await page.waitForSelector('input[type="email"]');

    console.log('Filling owner credentials: dripsense@gmail.com / PPS123@ ...');
    await page.type('input[type="email"]', 'dripsense@gmail.com');
    await page.type('input[type="password"]', 'PPS123@');

    console.log('Submitting login form...');
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(e => console.log('Nav done or client router transitioned'))
    ]);

    await new Promise(r => setTimeout(r, 2000));
    console.log('Current URL after login:', page.url());

    const dashboardScreenshotPath = path.join(ARTIFACT_DIR, 'owner_dashboard_logged_in.png');
    await page.screenshot({ path: dashboardScreenshotPath });
    console.log('Saved:', dashboardScreenshotPath);

    // 2. Owner Products
    console.log('2. Navigating to Owner Products http://localhost:5173/owner/products ...');
    await page.goto('http://localhost:5173/owner/products', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));
    const productsScreenshotPath = path.join(ARTIFACT_DIR, 'owner_products_management.png');
    await page.screenshot({ path: productsScreenshotPath });
    console.log('Saved:', productsScreenshotPath);

    // 3. Homepage with Downward Vertical Marquee and Top-Left Logo
    console.log('3. Navigating to Homepage http://localhost:5173 ...');
    const storePage = await browser.newPage();
    await storePage.setViewport({ width: 1440, height: 900 });
    await storePage.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    // If intro overlay exists, wait or skip
    await new Promise(r => setTimeout(r, 3500));
    const homepageScreenshotPath = path.join(ARTIFACT_DIR, 'homepage_preview.png');
    await storePage.screenshot({ path: homepageScreenshotPath });
    console.log('Saved:', homepageScreenshotPath);

    // 4. Drops Page (100vh locked, dark & red theme, no scroll)
    console.log('4. Navigating to Drops Page http://localhost:5173/drops ...');
    await storePage.goto('http://localhost:5173/drops', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));
    const dropsScreenshotPath = path.join(ARTIFACT_DIR, 'drops_preview.png');
    await storePage.screenshot({ path: dropsScreenshotPath });
    console.log('Saved:', dropsScreenshotPath);

    // 5. New Arrivals Page (Hanging gallery with curved string and binder clips)
    console.log('5. Navigating to New Arrivals http://localhost:5173/new ...');
    await storePage.goto('http://localhost:5173/new', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2500));
    const newArrivalsScreenshotPath = path.join(ARTIFACT_DIR, 'new_arrivals_preview.png');
    await storePage.screenshot({ path: newArrivalsScreenshotPath });
    console.log('Saved:', newArrivalsScreenshotPath);

    // 6. Product Detail Page (RAWLINE 3-column layout)
    console.log('6. Navigating to Product Detail http://localhost:5173/products/spider-atelier-canvas-work-jacket ...');
    await storePage.goto('http://localhost:5173/products/spider-atelier-canvas-work-jacket', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2500));
    const productDetailScreenshotPath = path.join(ARTIFACT_DIR, 'product_detail_preview.png');
    await storePage.screenshot({ path: productDetailScreenshotPath });
    console.log('Saved:', productDetailScreenshotPath);

    console.log('All verification screenshots captured successfully!');
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

run();
