import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { requireOwner, AuthenticatedRequest } from '../middleware/auth.js';
import { AnalyticsService } from '../services/AnalyticsService.js';
import { CatalogueService } from '../services/CatalogueService.js';
import { InventoryService } from '../services/InventoryService.js';
import { OrderService } from '../services/OrderService.js';
import { FulfilmentService } from '../services/FulfilmentService.js';
import { ReturnService } from '../services/ReturnService.js';
import { ContentService } from '../services/ContentService.js';
import { CustomerDirectoryService } from '../services/CustomerDirectoryService.js';
import { CustomerRequestService } from '../services/CustomerRequestService.js';
import { WhatsAppService } from '../services/WhatsAppService.js';
import { AuditService } from '../services/AuditService.js';
import {
  InventoryBalance,
  InventoryMovement,
  Order,
  User,
  Discount,
  AuditLog,
  Payment,
  PaymentAttempt,
  Refund,
  Category,
  Collection,
  SizeChart,
  MediaAsset,
  RecoveryCode,
  ReelItem,
  Product,
  ProductVariant,
} from '../models/index.js';

const router = Router();
router.use(requireOwner);

// 1. Operational Analytics & Live Dashboard
router.get('/analytics/overview', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
    const metrics = await AnalyticsService.getOverviewMetrics({ startDate, endDate });
    res.json(metrics);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Catalogue Products
router.get('/products', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await CatalogueService.listProducts({
      includeDrafts: true,
      status: req.query.status as string,
      search: req.query.search as string,
      category: req.query.category as string,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/products', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const product = await CatalogueService.createProduct(req.body, req.user!._id.toString());
    res.status(201).json({ product });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/products/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const product = await CatalogueService.updateProduct(
      req.params.id as string,
      req.body,
      req.user!._id.toString()
    );
    res.json({ product });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 3. Categories Management
router.get('/categories', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const categories = await Category.find().sort({ sortOrder: 1 }).lean();
    res.json({ categories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/categories', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const category = await CatalogueService.createCategory(req.body, req.user!._id.toString());
    res.status(201).json({ category });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/categories/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const category = await CatalogueService.updateCategory(
      req.params.id as string,
      req.body,
      req.user!._id.toString()
    );
    res.json({ category });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/categories/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const replacementSlug = req.query.replacementSlug as string;
    const result = await CatalogueService.deleteCategory(
      req.params.id as string,
      replacementSlug,
      req.user!._id.toString()
    );
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 4. Collections Management
router.get('/collections', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const collections = await CatalogueService.listCollections(true);
    res.json({ collections });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/collections', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const collection = await CatalogueService.createCollection(req.body, req.user!._id.toString());
    res.status(201).json({ collection });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/collections/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const collection = await CatalogueService.updateCollection(
      req.params.id as string,
      req.body,
      req.user!._id.toString()
    );
    res.json({ collection });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/collections/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await CatalogueService.deleteCollection(req.params.id as string, req.user!._id.toString());
    res.json({ deleted: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 5. Sizes & Size Charts
router.get('/size-charts', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const sizeCharts = await CatalogueService.listSizeCharts();
    res.json({ sizeCharts });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/size-charts', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const sizeChart = await CatalogueService.createSizeChart(req.body, req.user!._id.toString());
    res.status(201).json({ sizeChart });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/size-charts/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const sizeChart = await CatalogueService.updateSizeChart(
      req.params.id as string,
      req.body,
      req.user!._id.toString()
    );
    res.json({ sizeChart });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/size-charts/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await CatalogueService.deleteSizeChart(req.params.id as string, req.user!._id.toString());
    res.json({ deleted: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 6. Inventory Operations
router.get('/inventory', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const filter: any = {};
    if (req.query.includeDemo !== 'true') {
      const realIds = await Product.find({
        isDemoData: { $ne: true },
        status: { $ne: 'archived' },
      }).distinct('_id');
      filter.product = { $in: realIds };
    }
    if (req.query.lowStock === 'true') {
      filter.$expr = {
        $lte: [
          { $subtract: ['$onHand', { $add: ['$reserved', '$committed', '$unavailable'] }] },
          '$lowStockThreshold',
        ],
      };
    }
    const balances = await InventoryBalance.find(filter)
      .populate('product', 'title slug coverImage category')
      .populate('variant', 'size colorName colorHex pricePaise')
      .sort({ updatedAt: -1 })
      .lean();

    const formatted = balances.map((b: any) => ({
      _id: b._id,
      variantId: b.variant?._id,
      sku: b.sku,
      productTitle: b.product?.title || 'Unknown Product',
      productSlug: b.product?.slug,
      category: b.product?.category,
      coverImage: b.product?.coverImage,
      size: b.variant?.size,
      colorName: b.variant?.colorName,
      colorHex: b.variant?.colorHex,
      onHand: b.onHand,
      reserved: b.reserved,
      committed: b.committed,
      unavailable: b.unavailable,
      available: Math.max(0, b.onHand - b.reserved - b.committed - b.unavailable),
      lowStockThreshold: b.lowStockThreshold,
    }));

    res.json({ balances: formatted });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/inventory/adjust', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { variantId, delta, reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ error: 'A mandatory explanation reason is required for stock adjustments.' });
    }
    const balance = await InventoryService.adjustStock({
      variantId,
      delta: Number(delta),
      reason: reason.trim(),
      actorId: req.user!._id.toString(),
      actorRole: 'OWNER',
    });
    res.json({ balance, message: 'Stock balance adjusted successfully.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/inventory/movements', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const movements = await InventoryMovement.find()
      .sort({ createdAt: -1 })
      .limit(60)
      .lean();
    res.json({ movements });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Orders Workspace
router.get('/orders', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await OrderService.listOrders({
      status: req.query.status as string,
      paymentStatus: req.query.paymentStatus as string,
      fulfilmentStatus: req.query.fulfilmentStatus as string,
      courierName: req.query.courierName as string,
      city: req.query.city as string,
      state: req.query.state as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      excludeDemo: req.query.excludeDemo === 'true',
      search: req.query.search as string,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/orders/:reference', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const order = await OrderService.getOrderByReference(req.params.reference as string, undefined, undefined, true);
    res.json({ order });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

router.post('/orders/:reference/ship', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courierName, trackingNumber, trackingUrl } = req.body;
    const shipment = await FulfilmentService.createShipment({
      orderReference: req.params.reference as string,
      courierName,
      trackingNumber,
      trackingUrl,
      ownerId: req.user!._id.toString(),
    });
    res.json({ shipment, message: 'Shipment recorded successfully.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/orders/:reference/deliver', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const order = await FulfilmentService.markDelivered(req.params.reference as string, req.user!._id.toString());
    res.json({ order, message: 'Order marked as delivered.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/orders/:reference/delivery-estimate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { estimatedDeliveryDate, estimatedDeliveryRange, internalNotes } = req.body;
    const order = await OrderService.setDeliveryEstimate(req.params.reference as string, {
      date: estimatedDeliveryDate ? new Date(estimatedDeliveryDate) : undefined,
      range: estimatedDeliveryRange,
      notes: internalNotes,
      actorEmail: req.user!.email,
    });
    res.json({ order, message: 'Delivery estimate recorded.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/orders/:reference/cancel', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const order = await OrderService.cancelOrder(
      req.params.reference as string,
      req.body.reason || 'Cancelled by store director',
      'OWNER',
      req.user!._id.toString()
    );
    res.json({ order, message: 'Order cancelled and stock released.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 8. WhatsApp Communication Actions
router.post('/orders/:reference/whatsapp-draft', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const draft = await WhatsAppService.generateDraft({
      orderReference: req.params.reference as string,
      templateType: req.body.templateType,
      deliveryEstimate: req.body.deliveryEstimate,
      customMessage: req.body.customMessage,
      actorEmail: req.user!.email,
    });
    res.json(draft);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/orders/:reference/whatsapp-mark-opened', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { logId } = req.body;
    await WhatsAppService.markOpened(logId, req.user!.email);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/orders/:reference/whatsapp-mark-sent', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { logId } = req.body;
    await WhatsAppService.markSent(logId, req.user!.email);
    res.json({ success: true, message: 'WhatsApp message marked as manually sent in communications log.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/orders/:reference/communications', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const logs = await WhatsAppService.getLogs(req.params.reference as string);
    res.json({ logs });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 9. Payments & Refunds Workspace
router.get('/payments', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const [payments, total, attempts] = await Promise.all([
      Payment.find().sort({ capturedAt: -1 }).skip(skip).limit(limit).lean(),
      Payment.countDocuments(),
      PaymentAttempt.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    res.json({
      payments,
      recentAttempts: attempts,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/refunds', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const refunds = await Refund.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ refunds });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/orders/:reference/refund', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { amountPaise, reason } = req.body;
    const refund = await OrderService.issueRefund(req.params.reference as string, {
      amountPaise: Number(amountPaise),
      reason: reason || 'Customer refund issued by director',
      actorEmail: req.user!.email,
    });
    res.json({ refund, message: 'Refund registered successfully.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 10. Customer Directory
router.get('/customers', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await CustomerDirectoryService.listCustomers({
      type: req.query.type as any,
      search: req.query.search as string,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/customers/export/csv', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const csv = await CustomerDirectoryService.exportCsv();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=forme_customers_${Date.now()}.csv`);
    res.send(csv);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/customers/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const details = await CustomerDirectoryService.getCustomerDetails(req.params.id as string);
    res.json(details);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

router.patch('/customers/:id/notes', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await CustomerDirectoryService.updateNotes(req.params.id as string, req.body.notes);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/customers/:id/block', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await CustomerDirectoryService.setBlockedStatus({
      userId: req.params.id as string,
      isBlocked: true,
      reason: req.body.reason,
      ownerId: req.user!._id.toString(),
      ownerEmail: req.user!.email,
    });
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/customers/:id/unblock', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await CustomerDirectoryService.setBlockedStatus({
      userId: req.params.id as string,
      isBlocked: false,
      ownerId: req.user!._id.toString(),
      ownerEmail: req.user!.email,
    });
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/customers/:id/reset-password', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Registered customer not found.' });
    const { AuthService } = await import('../services/AuthService.js');
    await AuthService.requestPasswordReset(user.email);
    await AuditService.log({
      action: 'CUSTOMER_PASSWORD_RESET_TRIGGERED',
      actorId: req.user!._id.toString(),
      actorEmail: req.user!.email,
      actorRole: 'OWNER',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { customerEmail: user.email },
    });
    res.json({ success: true, message: `Password reset email dispatched to ${user.email}` });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 11. Customer Requests
router.get('/customer-requests', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await CustomerRequestService.listRequests({
      status: req.query.status as string,
      requestType: req.query.requestType as string,
      search: req.query.search as string,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/customer-requests/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const request = await CustomerRequestService.getRequestById(req.params.id as string);
    res.json({ request });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

router.patch('/customer-requests/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const request = await CustomerRequestService.updateRequest(req.params.id as string, {
      ...req.body,
      actorEmail: req.user!.email,
    });
    res.json({ request });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/customer-requests/:id/apply-address', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await CustomerRequestService.applyAddressChange(req.params.id as string, req.user!.email);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 12. Returns & Exchanges
router.get('/returns', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await ReturnService.listReturns({
      status: req.query.status as string,
      page: req.query.page ? Number(req.query.page) : 1,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/returns/:id/review', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const returnReq = await ReturnService.reviewReturn({
      returnId: req.params.id as string,
      status: req.body.status,
      inspectionNotes: req.body.inspectionNotes,
      restock: req.body.restock ?? true,
      refundAmountPaise: req.body.refundAmountPaise,
      ownerId: req.user!._id.toString(),
    });
    res.json({ returnRequest: returnReq });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 13. Discounts Management
router.get('/discounts', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const discounts = await Discount.find().sort({ createdAt: -1 }).lean();
    res.json({ discounts });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/discounts', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const discount = await Discount.create(req.body);
    res.status(201).json({ discount });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/discounts/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const discount = await Discount.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!discount) return res.status(404).json({ error: 'Discount not found.' });
    res.json({ discount });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/discounts/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await Discount.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 13b. Why Choose Drip sense — Instagram Reels Strip Management
router.get('/reels', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const reels = await ReelItem.find().sort({ sortOrder: 1 }).lean();
    res.json({ reels });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/reels', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const reel = await ReelItem.create(req.body);
    res.status(201).json({ reel });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/reels/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const reel = await ReelItem.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!reel) return res.status(404).json({ error: 'Reel item not found.' });
    res.json({ reel });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/reels/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ReelItem.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 13c. Controlled Demo / Test Data Cleanup (deletes ONLY tagged isDemoData: true records)
router.post('/demo-data/cleanup', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const demoProds = await Product.find({ isDemoData: true }).select('_id').lean();
    const demoProdIds = demoProds.map((p) => p._id);

    const [delVars, delBals, delProds, delOrders, delUsers, delReels] = await Promise.all([
      ProductVariant.deleteMany({ product: { $in: demoProdIds } }),
      InventoryBalance.deleteMany({ product: { $in: demoProdIds } }),
      Product.deleteMany({ isDemoData: true }),
      Order.deleteMany({ isDemoData: true }),
      User.deleteMany({ isDemoData: true, role: 'CUSTOMER' }),
      ReelItem.deleteMany({ isDemoData: true }),
    ]);

    await AuditService.log({
      action: 'DEMO_DATA_CLEANED',
      actorId: req.user!._id.toString(),
      actorEmail: req.user!.email,
      actorRole: 'OWNER',
      resourceType: 'System',
      details: {
        productsDeleted: delProds.deletedCount,
        variantsDeleted: delVars.deletedCount,
        balancesDeleted: delBals.deletedCount,
        ordersDeleted: delOrders.deletedCount,
        usersDeleted: delUsers.deletedCount,
        reelsDeleted: delReels.deletedCount,
      },
    });

    res.json({
      success: true,
      deleted: {
        products: delProds.deletedCount,
        orders: delOrders.deletedCount,
        users: delUsers.deletedCount,
        reels: delReels.deletedCount,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 14. Media Library is handled by mediaRoutes mounted at /api/owner/media

// 15. Content & Store Settings
router.get('/content/settings', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const settings = await ContentService.getStoreSettings();
    res.json({ settings });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/content/settings', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const settings = await ContentService.updateStoreSettings(req.body);
    res.json({ settings });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/content/sections', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const sections = await ContentService.getAllHomepageSections();
    res.json({ sections });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/content/sections/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const section = await ContentService.updateHomepageSection(req.params.id as string, req.body);
    res.json({ section });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 16. Security & Credentials
router.post('/security/change-password', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    }

    const user = await User.findById(req.user!._id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      return res.status(400).json({ error: 'Current password provided is incorrect.' });
    }

    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    await AuditService.log({
      action: 'OWNER_PASSWORD_CHANGED',
      actorEmail: user.email,
      actorRole: 'OWNER',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email },
    });

    res.json({ message: 'Password changed successfully.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/security/mfa/generate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const secret = speakeasy.generateSecret({
      name: `Drip sense (${user.email})`,
      length: 20,
    });

    // Temporarily save secret
    user.mfaSecret = secret.base32;
    await user.save();

    const qrCodeDataUrl = await QRCode.toDataURL(secret.otpauth_url!);

    res.json({
      secret: secret.base32,
      qrCode: qrCodeDataUrl,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/security/mfa/enable', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { code } = req.body;
    const user = await User.findById(req.user!._id).select('+mfaSecret');
    if (!user || !user.mfaSecret) {
      return res.status(400).json({ error: 'MFA setup not initialized.' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: code,
      window: 1,
    });

    if (!verified) {
      return res.status(400).json({ error: 'Invalid authentication code. Please check your authenticator app.' });
    }

    user.mfaEnabled = true;
    await user.save();

    // Generate 5 emergency backup codes
    const recoveryCodes: string[] = [];
    for (let i = 0; i < 5; i++) {
      const plainCode = `RC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      recoveryCodes.push(plainCode);
      const codeHash = await bcrypt.hash(plainCode, 10);
      await RecoveryCode.create({
        userId: user._id,
        codeHash,
      });
    }

    await AuditService.log({
      action: 'OWNER_MFA_ENABLED',
      actorEmail: user.email,
      actorRole: 'OWNER',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email },
    });

    res.json({
      message: 'Two-factor authentication enabled successfully.',
      recoveryCodes,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/security/mfa/disable', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    user.mfaEnabled = false;
    user.mfaSecret = undefined;
    await user.save();
    await RecoveryCode.deleteMany({ userId: user._id });

    await AuditService.log({
      action: 'OWNER_MFA_DISABLED',
      actorEmail: user.email,
      actorRole: 'OWNER',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email },
    });

    res.json({ message: 'Two-factor authentication disabled.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 17. Audit Logs
router.get('/audit-logs', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ logs });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
