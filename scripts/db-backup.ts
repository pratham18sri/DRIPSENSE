import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clothing_store_dev?replicaSet=rs0';

async function runBackup() {
  console.log('--- FORME ATELIER DATABASE BACKUP ---');
  console.log(`Connecting to: ${MONGO_URI}`);
  await mongoose.connect(MONGO_URI);

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection failed.');
  }

  const collections = await db.listCollections().toArray();
  const backupData: Record<string, any[]> = {};

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.resolve(process.cwd(), 'storage/backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  for (const col of collections) {
    const docs = await db.collection(col.name).find().toArray();
    backupData[col.name] = docs;
    console.log(`✓ Collection [${col.name}]: ${docs.length} documents exported.`);
  }

  const backupFilePath = path.join(backupDir, `backup-${timestamp}.json`);
  fs.writeFileSync(backupFilePath, JSON.stringify(backupData, null, 2), 'utf-8');

  console.log(`\nBackup successfully written to:\n${backupFilePath}`);
  await mongoose.disconnect();
}

runBackup().catch((err) => {
  console.error('Backup failed:', err);
  process.exit(1);
});
