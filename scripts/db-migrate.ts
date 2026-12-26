import { runMigrations } from '../database/migrate.js';
import { disconnectDatabase } from '../server/src/utils/db.js';

runMigrations()
  .then(() => disconnectDatabase())
  .catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
