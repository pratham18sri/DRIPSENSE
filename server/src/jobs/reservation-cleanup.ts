import { InventoryService } from '../services/InventoryService.js';

export async function processReservationCleanup(): Promise<number> {
  try {
    const count = await InventoryService.cleanupExpiredReservations();
    if (count > 0) {
      console.log(`[Job] Released ${count} expired inventory reservations.`);
    }
    return count;
  } catch (err) {
    console.error('[Job Error] Failed to process expired reservations:', err);
    return 0;
  }
}
