import { ensureIndexes } from '../database/ensure-indexes.js';
import { runMigrations } from '../database/migrate.js';
import { disconnectDatabase } from '../server/src/utils/db.js';

async function initDb() {
  console.log('====================================================');
  console.log('FORME Database Initialization Starting...');
  console.log('====================================================');

  await ensureIndexes();
  await runMigrations();

  console.log('====================================================');
  console.log('FORME Database Initialized Successfully!');
  console.log('====================================================');
  await disconnectDatabase();
}

initDb().catch((err) => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
