import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import { SchemaMigration } from '../server/src/models/index.js';
import * as migration001 from './migrations/001_initial_schema.js';

const migrations = [
  migration001,
];

export async function runMigrations(): Promise<void> {
  console.log('--- Checking schema migrations ---');
  await connectToDatabase();

  for (const m of migrations) {
    const existing = await SchemaMigration.findOne({ version: m.version });
    if (!existing) {
      console.log(`Executing migration ${m.version}: ${m.name}...`);
      await m.up();
      await SchemaMigration.create({
        version: m.version,
        name: m.name,
        executedAt: new Date(),
      });
      console.log(`✓ Migration ${m.version} completed.`);
    } else {
      console.log(`- Migration ${m.version} (${m.name}) already applied on ${existing.executedAt.toISOString()}`);
    }
  }

  console.log('--- Migrations up to date ---');
}

if (process.argv[1]?.endsWith('migrate.ts') || process.argv[1]?.endsWith('migrate.js') || process.argv[1]?.endsWith('db-migrate.ts')) {
  runMigrations()
    .then(() => disconnectDatabase())
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}
