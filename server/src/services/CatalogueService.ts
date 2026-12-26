import { Types } from 'mongoose';
import {
  Product,
  IProduct,
  ProductVariant,
  IProductVariant,
  Collection,
  Category,
  SizeChart,
  InventoryBalance,
  InventoryMovement,
} from '../models/index.js';
import { AuditService } from './AuditService.js';

export class CatalogueService {
  static async listProducts(params: {
    category?: string;
    collectionSlug?: string;
    status?: string;
    minPrice?: number;
    maxPrice?: number;
    size?: string;
    saleOnly?: boolean;
    newOnly?: boolean;
    search?: string;
    sort?: string;
    page?: number;
    limit?: number;
    includeDrafts?: boolean;
  }): Promise<{ products: any[]; total: number; page: number; totalPages: number }> {
    const filter: any = {};

    // Public endpoints only see active non-demo products unless explicit owner override
    if (!params.includeDrafts) {
      filter.status = 'active';
      filter.isDemoData = { $ne: true };
    } else if (params.status) {
      filter.status = params.status;
    }

    if (params.category && params.category !== 'all') {
      filter.category = params.category;
    }

    if (params.collectionSlug && params.collectionSlug !== 'all') {
      filter.collections = params.collectionSlug;
    }

    if (params.saleOnly) {
      filter.$expr = {
        $and: [
          { $gt: ['$compareAtPricePaise', 0] },
          { $gt: ['$compareAtPricePaise', '$basePricePaise'] },
        ],
      };
    }

    if (params.newOnly) {
      filter.isNewArrival = true;
    }

    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      filter.basePricePaise = {};
      if (params.minPrice !== undefined) filter.basePricePaise.$gte = params.minPrice;
      if (params.maxPrice !== undefined) filter.basePricePaise.$lte = params.maxPrice;
    }

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } },
      ];
    }

    // Sort options
    let sortQuery: any = { sortOrder: 1, createdAt: -1 };
    if (params.sort === 'price_asc') sortQuery = { basePricePaise: 1 };
    else if (params.sort === 'price_desc') sortQuery = { basePricePaise: -1 };
    else if (params.sort === 'newest') sortQuery = { createdAt: -1 };

    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 16));
    const skip = (page - 1) * limit;

    const [rawProducts, total] = await Promise.all([
      Product.find(filter).sort(sortQuery).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    // Attach variants with stock summary and resolved category details
    const productIds = rawProducts.map((p) => p._id);
    const [variants, balances, allCategories] = await Promise.all([
      ProductVariant.find({ product: { $in: productIds } }).lean(),
      InventoryBalance.find({ product: { $in: productIds } }).lean(),
      Category.find().lean(),
    ]);

    const catMap = new Map<string, { name: string; slug: string }>();
    for (const c of allCategories) {
      catMap.set(c._id.toString(), { name: c.name, slug: c.slug });
      catMap.set(c.slug, { name: c.name, slug: c.slug });
    }

    const balanceMap = new Map<string, any>();
    for (const b of balances) {
      balanceMap.set(b.variant.toString(), {
        onHand: b.onHand,
        reserved: b.reserved,
        committed: b.committed,
        unavailable: b.unavailable,
        available: Math.max(0, b.onHand - b.reserved - b.committed - b.unavailable),
      });
    }

    const variantMap = new Map<string, any[]>();
    for (const v of variants) {
      const pId = v.product.toString();
      if (!variantMap.has(pId)) variantMap.set(pId, []);
      const inv = balanceMap.get(v._id.toString()) || { onHand: 0, available: 0 };
      variantMap.get(pId)!.push({ ...v, inventory: inv });
    }

    const products = rawProducts.map((p) => {
      const rawCat = p.category ? p.category.toString() : '';
      const resolvedCat = catMap.get(rawCat);
      const isRawId = /^[0-9a-fA-F]{24}$/.test(rawCat);
      const categoryName = resolvedCat ? resolvedCat.name : (!isRawId && rawCat ? rawCat : 'CURATED CUT');
      const categorySlug = resolvedCat ? resolvedCat.slug : (!isRawId && rawCat ? rawCat : 'all');

      return {
        ...p,
        categoryName,
        categorySlug,
        categoryDisplay: categoryName,
        variants: variantMap.get(p._id.toString()) || [],
      };
    });

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getProductBySlug(slug: string, includeDrafts = false): Promise<any> {
    const filter: any = { slug };
    if (!includeDrafts) {
      filter.status = 'active';
      filter.isDemoData = { $ne: true };
    }

    const product = await Product.findOne(filter).lean();
    if (!product) {
      throw new Error('Product not found.');
    }

    const variants = await ProductVariant.find({ product: product._id }).lean();
    const balances = await InventoryBalance.find({ product: product._id }).lean();

    const balanceMap = new Map<string, any>();
    for (const b of balances) {
      balanceMap.set(b.variant.toString(), {
        onHand: b.onHand,
        reserved: b.reserved,
        committed: b.committed,
        unavailable: b.unavailable,
        available: Math.max(0, b.onHand - b.reserved - b.committed - b.unavailable),
      });
    }

    const enrichedVariants = variants.map((v) => ({
      ...v,
      inventory: balanceMap.get(v._id.toString()) || { onHand: 0, available: 0 },
    }));

    // Fetch related products from same category or collection (active non-demo only)
    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      status: 'active',
      isDemoData: { $ne: true },
    })
      .limit(4)
      .lean();

    // Fetch product-linked or category-linked size chart only when measurements exist
    let sizeChart: any = null;
    if (product.sizeChartId) {
      sizeChart = await SizeChart.findById(product.sizeChartId).lean();
    }
    if (!sizeChart) {
      sizeChart = await SizeChart.findOne({ category: product.category }).lean();
    }
    if (sizeChart && (!sizeChart.measurements || sizeChart.measurements.length === 0)) {
      sizeChart = null;
    }

    return {
      ...product,
      variants: enrichedVariants,
      related,
      sizeChart,
    };
  }

  static async createProduct(data: any, ownerId: string): Promise<IProduct> {
    const { variants, initialStock, ...productData } = data;

    const product = await Product.create(productData);

    if (variants && Array.isArray(variants)) {
      for (const v of variants) {
        const variant = await ProductVariant.create({
          ...v,
          product: product._id,
        });

        const stock = v.initialStock !== undefined ? v.initialStock : 10;
        await InventoryBalance.create({
          variant: variant._id,
          product: product._id,
          sku: variant.sku,
          onHand: stock,
          reserved: 0,
          committed: 0,
          unavailable: 0,
          lowStockThreshold: 5,
        });

        await InventoryMovement.create({
          variant: variant._id,
          sku: variant.sku,
          quantity: stock,
          movementType: 'INITIAL_LOAD',
          actorId: new Types.ObjectId(ownerId),
          actorRole: 'OWNER',
          reason: 'Product initial variant creation',
          onHandAfter: stock,
          reservedAfter: 0,
          committedAfter: 0,
          unavailableAfter: 0,
        });
      }
    }

    await AuditService.log({
      action: 'PRODUCT_CREATED',
      actorId: ownerId,
      resourceType: 'Product',
      resourceId: product._id.toString(),
      details: { title: product.title, slug: product.slug },
    });

    return product;
  }

  static async updateProduct(id: string, data: any, ownerId: string): Promise<IProduct> {
    const existing = await Product.findById(id);
    if (!existing) throw new Error('Product not found.');

    const { variants, ...productPatch } = data;
    const nextPrice = productPatch.basePricePaise !== undefined ? productPatch.basePricePaise : existing.basePricePaise;
    const nextStatus = productPatch.status || existing.status;

    if (variants && Array.isArray(variants)) {
      for (const v of variants) {
        if (!v.sku || !v.size || !v.colorName) continue;
        if (v._id) {
          await ProductVariant.findByIdAndUpdate(v._id, {
            $set: {
              size: v.size,
              colorName: v.colorName,
              colorHex: v.colorHex || '#101010',
              sku: v.sku.toUpperCase(),
              pricePaise: v.pricePaise,
              images: v.images || [],
            },
          });
          if (v.stock !== undefined) {
            await InventoryBalance.findOneAndUpdate(
              { variant: v._id },
              { $set: { onHand: Math.max(0, Number(v.stock)), sku: v.sku.toUpperCase() } }
            );
          }
        } else {
          const createdVar = await ProductVariant.create({
            product: existing._id,
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex || '#101010',
            sku: v.sku.toUpperCase(),
            pricePaise: v.pricePaise,
            images: v.images || [],
          });
          const stock = Math.max(0, Number(v.stock || 0));
          await InventoryBalance.create({
            variant: createdVar._id,
            product: existing._id,
            sku: createdVar.sku,
            onHand: stock,
            reserved: 0,
            committed: 0,
            unavailable: 0,
            lowStockThreshold: 5,
          });
        }
      }
    }

    const currentVariants = await ProductVariant.find({ product: existing._id }).lean();
    const currentBalances = await InventoryBalance.find({ product: existing._id }).lean();
    const totalAvail = currentBalances.reduce((s, b) => s + Math.max(0, b.onHand - b.reserved - b.committed - b.unavailable), 0);

    const missingFields: string[] = [];
    if (!nextPrice || nextPrice <= 0) missingFields.push('price');
    if (currentVariants.length === 0) missingFields.push('variants');
    if (totalAvail <= 0) missingFields.push('stock');
    if (!(productPatch.fabricDetails ?? existing.fabricDetails)) missingFields.push('fabricDetails');

    if (nextStatus === 'active' && (!nextPrice || nextPrice <= 0 || currentVariants.length === 0)) {
      throw new Error('Cannot publish product without a valid price (> ₹0) and at least one size/colour variant.');
    }

    productPatch.missingCommercialFields = missingFields;

    const product = await Product.findByIdAndUpdate(id, { $set: productPatch }, { new: true });
    if (!product) throw new Error('Product not found.');

    await AuditService.log({
      action: 'PRODUCT_UPDATED',
      actorId: ownerId,
      resourceType: 'Product',
      resourceId: product._id.toString(),
      details: { title: product.title, status: product.status },
    });

    return product;
  }

  static async listCategories(): Promise<any[]> {
    return Category.find().sort({ sortOrder: 1 }).lean();
  }

  static async createCategory(data: any, ownerId: string): Promise<any> {
    const category = await Category.create(data);
    await AuditService.log({
      action: 'CATEGORY_CREATED',
      actorId: ownerId,
      resourceType: 'Category',
      resourceId: category._id.toString(),
      details: { name: category.name, slug: category.slug },
    });
    return category;
  }

  static async updateCategory(id: string, data: any, ownerId: string): Promise<any> {
    const category = await Category.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!category) throw new Error('Category not found.');
    await AuditService.log({
      action: 'CATEGORY_UPDATED',
      actorId: ownerId,
      resourceType: 'Category',
      resourceId: category._id.toString(),
      details: { name: category.name },
    });
    return category;
  }

  static async deleteCategory(id: string, replacementSlug?: string, ownerId?: string): Promise<{ deleted: boolean; reassignedProducts: number }> {
    const category = await Category.findById(id);
    if (!category) throw new Error('Category not found.');

    const productCount = await Product.countDocuments({ category: category.slug });
    if (productCount > 0 && !replacementSlug) {
      throw new Error(
        `Cannot delete category "${category.name}" because ${productCount} products are assigned to it. Please provide a replacement category.`
      );
    }

    let reassigned = 0;
    if (productCount > 0 && replacementSlug) {
      const updateRes = await Product.updateMany(
        { category: category.slug },
        { $set: { category: replacementSlug } }
      );
      reassigned = updateRes.modifiedCount;
    }

    await Category.findByIdAndDelete(id);

    await AuditService.log({
      action: 'CATEGORY_DELETED',
      actorId: ownerId,
      resourceType: 'Category',
      resourceId: id,
      details: { name: category.name, slug: category.slug, reassignedProducts: reassigned },
    });

    return { deleted: true, reassignedProducts: reassigned };
  }

  static async listCollections(includeDrafts = false): Promise<any[]> {
    const filter = includeDrafts ? {} : { isPublished: true };
    return Collection.find(filter).sort({ sortOrder: 1 }).lean();
  }

  static async createCollection(data: any, ownerId: string): Promise<any> {
    const collection = await Collection.create(data);
    await AuditService.log({
      action: 'COLLECTION_CREATED',
      actorId: ownerId,
      resourceType: 'Collection',
      resourceId: collection._id.toString(),
      details: { title: collection.title, slug: collection.slug },
    });
    return collection;
  }

  static async updateCollection(id: string, data: any, ownerId: string): Promise<any> {
    const collection = await Collection.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!collection) throw new Error('Collection not found.');
    await AuditService.log({
      action: 'COLLECTION_UPDATED',
      actorId: ownerId,
      resourceType: 'Collection',
      resourceId: collection._id.toString(),
      details: { title: collection.title },
    });
    return collection;
  }

  static async deleteCollection(id: string, ownerId?: string): Promise<boolean> {
    const collection = await Collection.findByIdAndDelete(id);
    if (!collection) throw new Error('Collection not found.');
    await AuditService.log({
      action: 'COLLECTION_DELETED',
      actorId: ownerId,
      resourceType: 'Collection',
      resourceId: id,
      details: { title: collection.title },
    });
    return true;
  }

  static async listSizeCharts(): Promise<any[]> {
    const [charts, products] = await Promise.all([
      SizeChart.find().sort({ createdAt: -1 }).lean(),
      Product.find({ isDemoData: { $ne: true } }).select('title slug category sizeChartId').lean(),
    ]);
    return charts.map((chart: any) => {
      const linkedProducts = products.filter(
        (p: any) =>
          (p.sizeChartId && p.sizeChartId.toString() === chart._id.toString()) ||
          (!p.sizeChartId && p.category === chart.category)
      );
      return {
        ...chart,
        affectedProductCount: linkedProducts.length,
        affectedProducts: linkedProducts.map((p: any) => ({ _id: p._id, title: p.title, slug: p.slug })),
      };
    });
  }

  static async createSizeChart(data: any, ownerId: string): Promise<any> {
    const sizeChart = await SizeChart.create(data);
    await AuditService.log({
      action: 'SIZE_CHART_CREATED',
      actorId: ownerId,
      resourceType: 'SizeChart',
      resourceId: sizeChart._id.toString(),
      details: { title: sizeChart.title, category: sizeChart.category },
    });
    return sizeChart;
  }

  static async updateSizeChart(id: string, data: any, ownerId: string): Promise<any> {
    const sizeChart = await SizeChart.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!sizeChart) throw new Error('Size chart not found.');
    await AuditService.log({
      action: 'SIZE_CHART_UPDATED',
      actorId: ownerId,
      resourceType: 'SizeChart',
      resourceId: sizeChart._id.toString(),
      details: { title: sizeChart.title },
    });
    return sizeChart;
  }

  static async deleteSizeChart(id: string, ownerId?: string): Promise<boolean> {
    const chart = await SizeChart.findByIdAndDelete(id);
    if (!chart) throw new Error('Size chart not found.');
    await AuditService.log({
      action: 'SIZE_CHART_DELETED',
      actorId: ownerId,
      resourceType: 'SizeChart',
      resourceId: id,
      details: { title: chart.title },
    });
    return true;
  }
}
