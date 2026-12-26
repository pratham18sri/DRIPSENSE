import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import {
  Order,
  User,
  Payment,
  PaymentAttempt,
  Refund,
  CustomerRequest,
  ReturnRequest,
  CommunicationLog,
  AuditLog,
  InventoryBalance,
  Cart,
} from '../server/src/models/index.js';

async function cleanDummyData() {
  console.log('====================================================');
  console.log('🧹 PURGING ALL FAKE & DUMMY DATA FROM FORME ATELIER...');
  console.log('====================================================\n');

  await connectToDatabase();

  // 1. Delete all fake orders
  const ordersDeleted = await Order.deleteMany({});
  console.log(`✓ Deleted ${ordersDeleted.deletedCount} dummy orders.`);

  // 2. Delete all fake payments & payment attempts
  const paymentsDeleted = await Payment.deleteMany({});
  const attemptsDeleted = await PaymentAttempt.deleteMany({});
  console.log(`✓ Deleted ${paymentsDeleted.deletedCount} payments and ${attemptsDeleted.deletedCount} payment attempts.`);

  // 3. Delete all refunds
  const refundsDeleted = await Refund.deleteMany({});
  console.log(`✓ Deleted ${refundsDeleted.deletedCount} refund records.`);

  // 4. Delete all customer requests
  const requestsDeleted = await CustomerRequest.deleteMany({});
  console.log(`✓ Deleted ${requestsDeleted.deletedCount} customer requests.`);

  // 5. Delete all return requests
  const returnsDeleted = await ReturnRequest.deleteMany({});
  console.log(`✓ Deleted ${returnsDeleted.deletedCount} return requests.`);

  // 6. Delete all communication logs (WhatsApp drafts/sent)
  const commsDeleted = await CommunicationLog.deleteMany({});
  console.log(`✓ Deleted ${commsDeleted.deletedCount} communication logs.`);

  // 7. Delete all dummy customer carts
  const cartsDeleted = await Cart.deleteMany({});
  console.log(`✓ Deleted ${cartsDeleted.deletedCount} abandoned/test shopping carts.`);

  // 8. Delete all dummy customer users, keeping ONLY the real Owner/Admin accounts
  const customerUsersDeleted = await User.deleteMany({ role: 'CUSTOMER' });
  console.log(`✓ Deleted ${customerUsersDeleted.deletedCount} dummy customer accounts.`);

  // 8b. Delete test products created by test suites
  const { Product, ProductVariant } = await import('../server/src/models/index.js');
  const testProducts = await Product.find({ slug: { $regex: /^experimental-parka-/ } });
  if (testProducts.length > 0) {
    const ids = testProducts.map((p) => p._id);
    await ProductVariant.deleteMany({ product: { $in: ids } });
    await InventoryBalance.deleteMany({ product: { $in: ids } });
    await Product.deleteMany({ _id: { $in: ids } });
    console.log(`✓ Cleaned ${testProducts.length} temporary test products.`);
  }

  // Keep and verify real owner accounts
  const remainingOwners = await User.find({ role: 'OWNER' }).select('name email role');
  console.log('\nPreserved privileged Admin/Owner accounts:');
  remainingOwners.forEach((o) => console.log(`  - ${o.name} (${o.email}) [${o.role}]`));

  // 9. Reset inventory balances (clear reserved/committed so no phantom locks remain)
  const balanceReset = await InventoryBalance.updateMany(
    {},
    { $set: { reserved: 0, committed: 0, unavailable: 0 } }
  );
  console.log(`\n✓ Reset ${balanceReset.modifiedCount} inventory balances (cleared all phantom reservations).`);

  // 10. Clear fake test audit logs, keeping audit log fresh
  const auditDeleted = await AuditLog.deleteMany({
    $or: [
      { actorEmail: { $regex: /test|example\.com/i } },
      { 'details.email': { $regex: /test|example\.com/i } },
    ],
  });
  console.log(`✓ Cleaned ${auditDeleted.deletedCount} test-generated audit log entries.`);

  // 11. Normalize StoreSettings: set RAWLINE accent #FF1717 and clean contact details
  const { StoreSettings } = await import('../server/src/models/index.js');
  await StoreSettings.updateOne(
    {},
    {
      $set: {
        accentColor: '#FF1717',
        contactPhone: '',
        contactEmail: 'sagarkotak@gmail.com',
        'socialLinks.pinterest': '',
        'socialLinks.spotify': '',
      },
    }
  );
  console.log('✓ Normalized StoreSettings (updated accent to #FF1717, cleared dummy phone/socials).');

  console.log('\n====================================================');
  console.log('✅ DATABASE IS NOW COMPLETELY CLEAN OF ALL DUMMY DATA!');
  console.log('====================================================\n');

  await disconnectDatabase();
}

cleanDummyData().catch((err) => {
  console.error('Purge error:', err);
  process.exit(1);
});
