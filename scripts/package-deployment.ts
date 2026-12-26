import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

async function packageDeployment() {
  console.log('--- PACKAGING FORME FOR HOSTINGER & MONGODB ATLAS ---');

  const rootDir = process.cwd();
  const deployDir = path.join(rootDir, 'deploy');
  const bundleDir = path.join(deployDir, 'hostinger-app');

  if (fs.existsSync(bundleDir)) {
    fs.rmSync(bundleDir, { recursive: true, force: true });
  }
  fs.mkdirSync(bundleDir, { recursive: true });

  console.log('1. Verifying production builds...');
  if (!fs.existsSync(path.join(rootDir, 'server/dist')) || !fs.existsSync(path.join(rootDir, 'client/dist'))) {
    console.log('Building project artifacts...');
    execSync('npm run build', { stdio: 'inherit' });
  }

  console.log('2. Copying server build...');
  fs.cpSync(path.join(rootDir, 'server/dist'), path.join(bundleDir, 'server/dist'), { recursive: true });

  console.log('3. Copying client build...');
  fs.cpSync(path.join(rootDir, 'client/dist'), path.join(bundleDir, 'client/dist'), { recursive: true });

  console.log('4. Copying static media & SVG cutouts...');
  if (fs.existsSync(path.join(rootDir, 'storage/uploads'))) {
    fs.cpSync(path.join(rootDir, 'storage/uploads'), path.join(bundleDir, 'storage/uploads'), { recursive: true });
  }

  console.log('5. Creating production package.json...');
  const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'));
  const prodPkg = {
    name: rootPkg.name,
    version: rootPkg.version,
    description: rootPkg.description,
    main: 'server/dist/server/src/index.js',
    scripts: {
      start: 'node server/dist/server/src/index.js',
      'owner:create': 'node server/dist/scripts/owner-create.js',
      'jobs:run': 'node server/dist/server/src/jobs/reservation-cleanup.js',
    },
    dependencies: rootPkg.dependencies,
    engines: {
      node: '>=18.0.0',
    },
  };
  fs.writeFileSync(path.join(bundleDir, 'package.json'), JSON.stringify(prodPkg, null, 2), 'utf-8');

  console.log('6. Generating production .env template...');
  const envProduction = `# FORME PRODUCTION ENVIRONMENT CONFIGURATION
NODE_ENV=production
PORT=5000
CLIENT_URL=https://your-domain.com

# MONGODB ATLAS REPLICA SET
# Format: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/forme_production?retryWrites=true&w=majority
MONGODB_URI=mongodb+srv://forme_admin:<PASSWORD>@forme-cluster.mongodb.net/forme_production?retryWrites=true&w=majority

# SECURITY CREDENTIALS
SESSION_SECRET=change_this_to_a_cryptographically_secure_random_64_character_string
MFA_SERVICE_NAME=FORME Atelier

# PAYMENT GATEWAY (Set to live for real transactions)
PAYMENT_MODE=simulator
RAZORPAY_KEY_ID=rzp_live_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# EMAIL NOTIFICATIONS (SMTP)
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=concierge@your-domain.com
SMTP_PASS=your_email_password
EMAIL_FROM="FORME Atelier" <concierge@your-domain.com>
`;
  fs.writeFileSync(path.join(bundleDir, '.env.production.example'), envProduction, 'utf-8');

  console.log('7. Writing Hostinger deployment instructions...');
  const deployGuide = `# HOSTINGER DEPLOYMENT & MONGODB ATLAS SETUP GUIDE

## Prerequisites
1. Hostinger Business Web Hosting or VPS with Node.js support enabled (Node 18+ or Node 20+).
2. MongoDB Atlas Account (Free M0 cluster or M10+ dedicated replica set).

## Step 1: MongoDB Atlas Replica Set Setup
1. Create a free M0 or production M10 replica set cluster at https://cloud.mongodb.com.
2. In **Database Access**, create a user (e.g. \`forme_admin\`) with \`readWriteAnyDatabase\` role.
3. In **Network Access**, add Hostinger's server IP or allow \`0.0.0.0/0\` with strict credentials.
4. Copy the SRV connection URI:
   \`mongodb+srv://forme_admin:<PASSWORD>@cluster0.mongodb.net/forme_production?retryWrites=true&w=majority\`

## Step 2: Hostinger Application Setup
1. In Hostinger hPanel, navigate to **Websites** -> **Manage** -> **Node.js**.
2. Select Node.js version **20.x**.
3. Application Root: \`public_html\` (or your app directory).
4. Application Startup File: \`server/dist/server/src/index.js\`.
5. Upload the files inside \`deploy/hostinger-app\` to your Hostinger application root.
6. Copy \`.env.production.example\` to \`.env\` and insert your live secrets:
   - \`MONGODB_URI\` from Atlas.
   - \`SESSION_SECRET\` random secure string.
   - \`CLIENT_URL\` set to your live domain (e.g. \`https://forme-store.com\`).
   - Razorpay production keys when ready.

## Step 3: Install Production Dependencies
In Hostinger Terminal or SSH:
\`\`\`bash
npm install --omit=dev
\`\`\`

## Step 4: Provision Owner Account
To create your secured OWNER account:
\`\`\`bash
node -e "
import('./server/dist/scripts/owner-create.js').catch(console.error);
"
\`\`\`
Or run:
\`\`\`bash
npm run owner:create -- --name "Store Director" --email "director@your-domain.com" --password "YourStrongPassword123!"
\`\`\`

## Step 5: Start & Verify
1. Click **Restart Node.js App** in Hostinger hPanel.
2. Visit your domain:
   - Storefront: \`https://your-domain.com\`
   - Owner Console: \`https://your-domain.com/owner/login\`
`;
  fs.writeFileSync(path.join(bundleDir, 'README-HOSTINGER-DEPLOY.md'), deployGuide, 'utf-8');

  console.log('\n--- PACKAGING COMPLETE ---');
  console.log(`Deployment files generated in:\n${bundleDir}`);
  console.log('Ready for direct upload to Hostinger application hosting.');
}

packageDeployment().catch((err) => {
  console.error('Packaging failed:', err);
  process.exit(1);
});
