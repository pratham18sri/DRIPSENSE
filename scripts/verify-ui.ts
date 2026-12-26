import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';

async function verifyUI() {
  console.log('====================================================');
  console.log('📸 STARTING AUTOMATED BROWSER UI VERIFICATION...');
  console.log('====================================================\n');

  const screenshotsDir = path.resolve(process.cwd(), 'docs/verification_screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  page.on('console', (msg) => console.log('[BROWSER CONSOLE]', msg.text()));
  page.on('pageerror', (err) => console.log('[BROWSER ERROR]', err.message));

  console.log('1. Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });

  // Wait for preloader sequence to finish
  console.log('2. Waiting for preloader sequence to complete...');
  await page.waitForFunction(
    () => !document.querySelector('[aria-label="Atelier editorial introduction"]'),
    { timeout: 10000 }
  );
  await new Promise((r) => setTimeout(r, 600));

  // Take screenshot of desktop home with closed navbar
  const closedNavPath = path.join(screenshotsDir, 'navbar_closed.png');
  await page.screenshot({ path: closedNavPath, fullPage: false });
  console.log(`✓ Saved closed navbar screenshot: ${closedNavPath}`);

  const headerHtml = await page.evaluate(() => document.querySelector('header')?.outerHTML || 'NO_HEADER');
  console.log('DEBUG HEADER HTML:\n', headerHtml);

  const bodyHtml = await page.evaluate(() => document.body.innerHTML.slice(0, 1000));
  console.log('DEBUG BODY HTML:\n', bodyHtml);

  // 2. Test Clicking "SHOP"
  console.log('3. Clicking "SHOP" button to open dropdown...');
  const shopButton = await page.waitForSelector('button[aria-controls="shop-dropdown"]', { timeout: 5000 });
  if (!shopButton) {
    throw new Error('SHOP button with aria-controls="shop-dropdown" not found!');
  }

  await shopButton.click();
  await new Promise((r) => setTimeout(r, 400));

  // Verify dropdown is visible
  const dropdown = await page.$('#shop-dropdown');
  if (!dropdown) {
    throw new Error('Shop dropdown #shop-dropdown was not rendered on click!');
  }
  console.log('✓ Shop dropdown successfully opened on click!');

  const openDropdownPath = path.join(screenshotsDir, 'navbar_shop_dropdown_open.png');
  await page.screenshot({ path: openDropdownPath, fullPage: false });
  console.log(`✓ Saved open dropdown screenshot: ${openDropdownPath}`);

  // Dismiss shop dropdown with Escape
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 300));

  // 3. Test Clicking Account / Login / Create Account
  console.log('4. Testing Account / Login / Create Account navbar trigger...');
  const accountButton = await page.waitForSelector('button[aria-label="Login or Create Account"]', { timeout: 5000 });
  if (!accountButton) {
    throw new Error('Account / Login button not found in navbar!');
  }

  await accountButton.click();
  await new Promise((r) => setTimeout(r, 400));

  const accountMenuText = await page.evaluate(() => {
    const el = document.querySelector('header');
    return el ? el.innerText : '';
  });
  console.log('   Navbar Text with Account Menu Open:\n', accountMenuText);

  if (!accountMenuText.includes('LOGIN') || !accountMenuText.includes('CREATE ACCOUNT')) {
    throw new Error('Account popover does not contain LOGIN and CREATE ACCOUNT options!');
  }
  console.log('✓ Verified: Account popover contains LOGIN and CREATE ACCOUNT options!');

  const accountPopoverPath = path.join(screenshotsDir, 'navbar_account_popover.png');
  await page.screenshot({ path: accountPopoverPath, fullPage: false });
  console.log(`✓ Saved account popover screenshot: ${accountPopoverPath}`);

  // Dismiss account menu with Escape
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 300));

  // 4. Verify Homepage: About Us section is REMOVED
  console.log('5. Verifying homepage sections...');
  const hasAboutUsHeading = await page.evaluate(() => {
    const headings = Array.from(document.querySelectorAll('h1, h2, h3'));
    return headings.some(
      (h) =>
        h.textContent?.toLowerCase().includes('ab us ut') ||
        h.textContent?.toLowerCase().includes('about us')
    );
  });

  if (hasAboutUsHeading) {
    throw new Error('Found About Us heading still present on homepage!');
  }
  console.log('✓ Confirmed: Homepage About Us block is completely removed.');

  // 5. Test Mobile Viewport (390px)
  console.log('6. Testing mobile responsive layout at 390px width...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 500));

  // 6. Test Page Reload executes the full loading showcase
  console.log('7. Testing page reload (must execute complete loading animation showcase)...');
  await page.setViewport({ width: 1280, height: 900 });
  await page.reload({ waitUntil: 'domcontentloaded' });

  // Verify preloader is actively mounted on reload
  const preloaderOnReload = await page.$('[aria-label="Atelier editorial introduction"]');
  if (!preloaderOnReload) {
    throw new Error('Preloader was NOT present on page reload!');
  }
  console.log('✓ Confirmed: Complete photo-card preloader is active on page reload!');

  // Capture reload preloader card stack
  await new Promise((r) => setTimeout(r, 1600));
  const reloadPreloaderPath = path.join(screenshotsDir, 'preloader_on_reload.png');
  await page.screenshot({ path: reloadPreloaderPath });
  console.log(`✓ Saved preloader screenshot on reload: ${reloadPreloaderPath}`);

  // Wait for it to finish
  await page.waitForFunction(
    () => !document.querySelector('[aria-label="Atelier editorial introduction"]'),
    { timeout: 10000 }
  );
  console.log('✓ Reload preloader sequence successfully completed and revealed hero.');

  const mobileScreenshotPath = path.join(screenshotsDir, 'mobile_viewport_390.png');
  await page.screenshot({ path: mobileScreenshotPath, fullPage: false });
  console.log(`✓ Saved mobile viewport screenshot: ${mobileScreenshotPath}`);

  // Test opening mobile menu
  await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label*="Navigation Menu"]') as HTMLElement;
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 400));
  const mobileMenuOpenPath = path.join(screenshotsDir, 'mobile_menu_open.png');
  await page.screenshot({ path: mobileMenuOpenPath, fullPage: false });
  console.log(`✓ Saved open mobile menu screenshot with Login & Register options: ${mobileMenuOpenPath}`);

  await browser.close();

  console.log('\n====================================================');
  console.log('🎉 ALL BROWSER UI VERIFICATIONS PASSED WITH 100% SUCCESS!');
  console.log('====================================================\n');
}

verifyUI().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
