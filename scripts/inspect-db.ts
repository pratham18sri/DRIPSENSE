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
} from '../server/src/models/index.js';

async function main() {
  await connectToDatabase();
  console.log('Orders count:', await Order.countDocuments());
  console.log('Users count:', await User.countDocuments());
  console.log('Payments count:', await Payment.countDocuments());
  console.log('Payment Attempts count:', await PaymentAttempt.countDocuments());
  console.log('Refunds count:', await Refund.countDocuments());
  console.log('Customer Requests count:', await CustomerRequest.countDocuments());
  console.log('Return Requests count:', await ReturnRequest.countDocuments());
  console.log('Communication Logs count:', await CommunicationLog.countDocuments());

  const orders = await Order.find().select('orderReference customerName customerEmail totalPaise orderStatus paymentStatus createdAt').lean();
  console.log('\n--- Orders ---');
  console.log(JSON.stringify(orders, null, 2));

  const users = await User.find().select('name email role isEmailVerified createdAt').lean();
  console.log('\n--- Users ---');
  console.log(JSON.stringify(users, null, 2));

  const { StoreSettings, Category, Product } = await import('../server/src/models/index.js');
  const categories = await Category.find().lean();
  console.log('\n--- Categories in DB ---');
  console.log(categories.map((c: any) => ({ name: c.name, slug: c.slug })));
  const productCategories = await Product.distinct('category');
  console.log('\n--- Product Categories ---', productCategories);
  const settings = await StoreSettings.findOne().lean();
  console.log('\n--- StoreSettings ---');
  console.log(JSON.stringify(settings, null, 2));

  await disconnectDatabase();
}

main().catch(console.error);
