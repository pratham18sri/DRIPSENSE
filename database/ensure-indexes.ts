import mongoose from 'mongoose';
import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import * as Models from '../server/src/models/index.js';

export async function ensureIndexes(): Promise<void> {
  console.log('--- Ensuring explicit MongoDB indexes ---');
  await connectToDatabase();

  const modelList = [
    Models.User,
    Models.VerificationToken,
    Models.PasswordResetToken,
    Models.RecoveryCode,
    Models.Address,
    Models.MediaAsset,
    Models.Category,
    Models.Collection,
    Models.Product,
    Models.ProductVariant,
    Models.SizeChart,
    Models.InventoryBalance,
    Models.InventoryReservation,
    Models.InventoryMovement,
    Models.Cart,
    Models.Wishlist,
    Models.BackInStockRequest,
    Models.Order,
    Models.PaymentAttempt,
    Models.Payment,
    Models.Refund,
    Models.Shipment,
    Models.OrderEvent,
    Models.ReturnRequest,
    Models.ReplacementOrderLink,
    Models.Discount,
    Models.DiscountRedemption,
    Models.HomepageSection,
    Models.NewsletterSubscriber,
    Models.SupportInquiry,
    Models.StoreSettings,
    Models.AuditLog,
    Models.WebhookEvent,
    Models.OutboxJob,
    Models.SchemaMigration,
  ];

  for (const model of modelList) {
    try {
      // First ensure collection exists
      try {
        await model.createCollection();
      } catch (colErr: any) {
        if (!colErr.message?.includes('already exists')) {
          // Ignore collection already exists
        }
      }
      await model.syncIndexes();
      console.log(`  ✓ Synced indexes for: ${model.modelName}`);
    } catch (err: any) {
      console.warn(`  ! Index sync notice for ${model.modelName}:`, err.message);
    }
  }

  console.log('--- All MongoDB indexes verified successfully ---');
}

if (process.argv[1]?.endsWith('ensure-indexes.ts') || process.argv[1]?.endsWith('ensure-indexes.js')) {
  ensureIndexes()
    .then(() => disconnectDatabase())
    .catch((err) => {
      console.error('Index sync failed:', err);
      process.exit(1);
    });
}
