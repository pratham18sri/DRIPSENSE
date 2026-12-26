# HOSTINGER DEPLOYMENT & MONGODB ATLAS SETUP GUIDE

## Prerequisites
1. Hostinger Business Web Hosting or VPS with Node.js support enabled (Node 18+ or Node 20+).
2. MongoDB Atlas Account (Free M0 cluster or M10+ dedicated replica set).

## Step 1: MongoDB Atlas Replica Set Setup
1. Create a free M0 or production M10 replica set cluster at https://cloud.mongodb.com.
2. In **Database Access**, create a user (e.g. `forme_admin`) with `readWriteAnyDatabase` role.
3. In **Network Access**, add Hostinger's server IP or allow `0.0.0.0/0` with strict credentials.
4. Copy the SRV connection URI:
   `mongodb+srv://forme_admin:<PASSWORD>@cluster0.mongodb.net/forme_production?retryWrites=true&w=majority`

## Step 2: Hostinger Application Setup
1. In Hostinger hPanel, navigate to **Websites** -> **Manage** -> **Node.js**.
2. Select Node.js version **20.x**.
3. Application Root: `public_html` (or your app directory).
4. Application Startup File: `server/dist/server/src/index.js`.
5. Upload the files inside `deploy/hostinger-app` to your Hostinger application root.
6. Copy `.env.production.example` to `.env` and insert your live secrets:
   - `MONGODB_URI` from Atlas.
   - `SESSION_SECRET` random secure string.
   - `CLIENT_URL` set to your live domain (e.g. `https://forme-store.com`).
   - Razorpay production keys when ready.

## Step 3: Install Production Dependencies
In Hostinger Terminal or SSH:
```bash
npm install --omit=dev
```

## Step 4: Provision Owner Account
To create your secured OWNER account:
```bash
node -e "
import('./server/dist/scripts/owner-create.js').catch(console.error);
"
```
Or run:
```bash
npm run owner:create -- --name "Store Director" --email "director@your-domain.com" --password "YourStrongPassword123!"
```

## Step 5: Start & Verify
1. Click **Restart Node.js App** in Hostinger hPanel.
2. Visit your domain:
   - Storefront: `https://your-domain.com`
   - Owner Console: `https://your-domain.com/owner/login`
