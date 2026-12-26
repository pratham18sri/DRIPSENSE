import { seedDatabase } from '../database/seed.js';
import { disconnectDatabase } from '../server/src/utils/db.js';

seedDatabase()
  .then(() => disconnectDatabase())
  .catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
  });
