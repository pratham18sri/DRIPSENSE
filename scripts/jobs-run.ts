import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import { processReservationCleanup } from '../server/src/jobs/reservation-cleanup.js';

async function runJobs() {
  console.log('--- Running Scheduled Outbox & Cleanup Jobs ---');
  await connectToDatabase();

  const isDaemon = process.argv.includes('--daemon');

  if (isDaemon) {
    console.log('Running background jobs in daemon mode (every 60s)...');
    setInterval(async () => {
      await processReservationCleanup();
    }, 60000);
  } else {
    const cleaned = await processReservationCleanup();
    console.log(`✓ Job completed. ${cleaned} reservations processed.`);
    await disconnectDatabase();
  }
}

runJobs().catch((err) => {
  console.error('Job execution failed:', err);
  process.exit(1);
});
