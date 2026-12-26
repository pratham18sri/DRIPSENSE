import { connectToDatabase } from '../server/src/utils/db.js';
import { Product, ProductVariant, InventoryBalance, InventoryMovement } from '../server/src/models/index.js';
import dotenv from 'dotenv';
dotenv.config();

async function cleanTestParkas() {
  await connectToDatabase();
  const testParkas = await Product.find({ slug: { $regex: /^experimental-parka-/ } });
  console.log(`Found ${testParkas.length} test experimental parkas to clean.`);
  
  for (const p of testParkas) {
    await ProductVariant.deleteMany({ product: p._id });
    await InventoryBalance.deleteMany({ product: p._id });
    await InventoryMovement.deleteMany({ product: p._id });
    await Product.deleteOne({ _id: p._id });
  }
  console.log("Successfully removed all test experimental parkas!");
  process.exit(0);
}

cleanTestParkas();
