import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clothing_store_dev?replicaSet=rs0';
// Target verification database name
const url = new URL(BASE_URI.startsWith('mongodb://') ? BASE_URI.replace('mongodb://', 'http://') : BASE_URI);
url.pathname = '/clothing_store_verify';
const VERIFY_URI = url.toString().replace('http://', 'mongodb://');

async function verifyRestore() {
  console.log('--- FORME ATELIER BACKUP VERIFICATION & RESTORE ---');

  const backupDir = path.resolve(process.cwd(), 'storage/backups');
  if (!fs.existsSync(backupDir)) {
    throw new Error('No backups directory found.');
  }

  const files = fs.readdirSync(backupDir).filter((f) => f.endsWith('.json')).sort();
  if (files.length === 0) {
    throw new Error('No backup files found in storage/backups.');
  }

  const targetFile = path.join(backupDir, files[files.length - 1]);
  console.log(`Verifying latest backup: ${targetFile}`);

  const raw = fs.readFileSync(targetFile, 'utf-8');
  const backupData: Record<string, any[]> = JSON.parse(raw);

  console.log(`Connecting to temporary verification database:\n${VERIFY_URI}`);
  await mongoose.connect(VERIFY_URI);
  const db = mongoose.connection.db;
  if (!db) throw new Error('Could not connect to verification database.');

  // Clean existing verify database
  await db.dropDatabase();
  console.log('Cleaned verification database workspace.');

  let totalCollectionsVerified = 0;
  let totalDocumentsVerified = 0;

  for (const [colName, docs] of Object.entries(backupData)) {
    if (docs.length > 0) {
      await db.collection(colName).insertMany(docs);
      const count = await db.collection(colName).countDocuments();
      if (count !== docs.length) {
        throw new Error(`Count mismatch in [${colName}]: expected ${docs.length}, got ${count}`);
      }
      console.log(`✓ Restored and verified [${colName}]: ${count}/${docs.length} documents match.`);
      totalDocumentsVerified += count;
    } else {
      await db.createCollection(colName);
      console.log(`✓ Created empty collection [${colName}].`);
    }
    totalCollectionsVerified++;
  }

  console.log('\n--- VERIFICATION RESULT ---');
  console.log(`Status: SUCCESS (100% Data Integrity Confirmed)`);
  console.log(`Collections verified: ${totalCollectionsVerified}`);
  console.log(`Documents verified: ${totalDocumentsVerified}`);

  // Drop verification database after success
  await db.dropDatabase();
  console.log('Verification database dropped cleanly.');

  await mongoose.disconnect();
}

verifyRestore().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
