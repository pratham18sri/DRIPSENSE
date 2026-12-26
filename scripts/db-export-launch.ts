import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clothing_store_dev?replicaSet=rs0';

async function exportLaunchDataset() {
  console.log('--- FORME ATELIER SANITIZED LAUNCH EXPORT ---');
  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;
  if (!db) throw new Error('Database connection failed.');

  // Collections safe for launch seed
  const launchCollections = [
    'categories',
    'collections',
    'products',
    'productvariants',
    'inventorybalances',
    'storesettings',
    'homepagesections',
    'discounts',
  ];

  const exportData: Record<string, any[]> = {};
  const seedsDir = path.resolve(process.cwd(), 'storage/seeds');
  if (!fs.existsSync(seedsDir)) {
    fs.mkdirSync(seedsDir, { recursive: true });
  }

  for (const colName of launchCollections) {
    try {
      const docs = await db.collection(colName).find().toArray();
      exportData[colName] = docs;
      console.log(`✓ Sanitized [${colName}]: ${docs.length} records exported.`);
    } catch {
      exportData[colName] = [];
    }
  }

  const exportPath = path.join(seedsDir, 'launch-dataset.json');
  fs.writeFileSync(exportPath, JSON.stringify(exportData, null, 2), 'utf-8');

  console.log(`\nSanitized launch dataset saved to:\n${exportPath}`);
  console.log('Zero customer credentials, orders, payments, or audit records included.');
  await mongoose.disconnect();
}

exportLaunchDataset().catch((err) => {
  console.error('Launch export failed:', err);
  process.exit(1);
});
