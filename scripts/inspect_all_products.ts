import { connectToDatabase } from '../server/src/utils/db.js';
import { Product, Category } from '../server/src/models/index.js';
import dotenv from 'dotenv';
dotenv.config();

async function inspectProducts() {
  await connectToDatabase();
  const categories = await Category.find().lean();
  console.log("Categories in DB:", categories.map(c => ({ id: c._id.toString(), name: c.name, slug: c.slug })));

  const products = await Product.find().lean();
  console.log(`Total products in DB: ${products.length}`);
  for (const p of products) {
    console.log(`- [${p.status}] ${p.title} (slug: ${p.slug}, cover: ${p.coverImage}, cat: ${p.category})`);
  }
  process.exit(0);
}

inspectProducts();
