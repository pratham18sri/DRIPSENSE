import {
  Order,
  Refund,
  InventoryBalance,
  ReturnRequest,
  User,
  CustomerRequest,
  OutboxJob,
  Product,
} from '../models/index.js';

export class AnalyticsService {
  static async getOverviewMetrics(params?: {
    startDate?: Date;
    endDate?: Date;
  }): Promise<any> {
    const dateFilter: any = {};
    if (params?.startDate || params?.endDate) {
      dateFilter.createdAt = {};
      if (params.startDate) dateFilter.createdAt.$gte = params.startDate;
      if (params.endDate) dateFilter.createdAt.$lte = params.endDate;
    }

    // Strictly exclude demo/test records from normal business metrics
    const nonDemoFilter = { isDemoData: { $ne: true } };
    const realProductIds = await Product.find({
      isDemoData: { $ne: true },
      status: { $ne: 'archived' },
    }).distinct('_id');

    // Qualifying orders for completed sales: confirmed, processing, shipped, delivered
    const qualifyingStatuses = ['confirmed', 'processing', 'shipped', 'delivered'];

    const [
      orderStats,
      refundStats,
      totalCustomers,
      newCustomers,
      ordersPlaced,
      paidOrdersCount,
      pendingPaymentsCount,
      awaitingPackingCount,
      shippedOrdersCount,
      deliveredOrdersCount,
      cancellationRequestsCount,
      returnRequestsCount,
      lowStockCount,
      outOfStockCount,
      failedReconciliationsCount,
      demoOrdersCount,
      draftProducts,
    ] = await Promise.all([
      // Sales aggregation
      Order.aggregate([
        {
          $match: {
            ...dateFilter,
            ...nonDemoFilter,
            orderStatus: { $in: qualifyingStatuses },
          },
        },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            paidOrders: {
              $sum: { $cond: [{ $eq: ['$paymentStatus', 'captured'] }, 1, 0] },
            },
            grossMerchandiseSalesPaise: { $sum: '$subtotalPaise' },
            totalDiscountsPaise: { $sum: '$discountPaise' },
            totalShippingPaise: { $sum: '$shippingPaise' },
            totalTaxPaise: { $sum: '$taxPaise' },
            totalCollectedPaise: {
              $sum: { $cond: [{ $eq: ['$paymentStatus', 'captured'] }, '$totalPaise', 0] },
            },
            unitsSold: { $sum: { $sum: '$items.quantity' } },
          },
        },
      ]),
      // Refund aggregation (excluding demo orders)
      Refund.aggregate([
        {
          $match: {
            ...dateFilter,
            status: 'succeeded',
          },
        },
        {
          $lookup: {
            from: 'orders',
            localField: 'orderReference',
            foreignField: 'orderReference',
            as: 'ord',
          },
        },
        { $unwind: { path: '$ord', preserveNullAndEmptyArrays: true } },
        { $match: { 'ord.isDemoData': { $ne: true } } },
        {
          $group: {
            _id: null,
            merchandiseRefundsPaise: { $sum: '$amountPaise' },
            refundCount: { $sum: 1 },
          },
        },
      ]),
      User.countDocuments({ role: 'CUSTOMER', ...nonDemoFilter }),
      User.countDocuments({ role: 'CUSTOMER', ...nonDemoFilter, ...dateFilter }),
      Order.countDocuments({ ...dateFilter, ...nonDemoFilter }),
      Order.countDocuments({ ...dateFilter, ...nonDemoFilter, paymentStatus: 'captured' }),
      Order.countDocuments({ ...dateFilter, ...nonDemoFilter, paymentStatus: 'pending' }),
      Order.countDocuments({
        ...dateFilter,
        ...nonDemoFilter,
        paymentStatus: 'captured',
        fulfilmentStatus: { $in: ['unfulfilled', 'partially_shipped'] },
      }),
      Order.countDocuments({ ...dateFilter, ...nonDemoFilter, fulfilmentStatus: 'shipped' }),
      Order.countDocuments({ ...dateFilter, ...nonDemoFilter, fulfilmentStatus: 'delivered' }),
      CustomerRequest.countDocuments({ ...dateFilter, requestType: 'cancellation' }),
      ReturnRequest.countDocuments(dateFilter),
      InventoryBalance.countDocuments({
        product: { $in: realProductIds },
        $expr: {
          $lte: [
            { $subtract: ['$onHand', { $add: ['$reserved', '$committed', '$unavailable'] }] },
            '$lowStockThreshold',
          ],
        },
      }),
      InventoryBalance.countDocuments({
        product: { $in: realProductIds },
        $expr: {
          $lte: [
            { $subtract: ['$onHand', { $add: ['$reserved', '$committed', '$unavailable'] }] },
            0,
          ],
        },
      }),
      OutboxJob.countDocuments({ status: 'failed' }),
      Order.countDocuments({ isDemoData: true }),
      Product.find({ status: 'draft', isDemoData: { $ne: true } }).select('title slug missingCommercialFields').lean(),
    ]);

    const stats = orderStats[0] || {};
    const refStats = refundStats[0] || {};

    const grossSales = stats.grossMerchandiseSalesPaise || 0;
    const discounts = stats.totalDiscountsPaise || 0;
    const refunds = refStats.merchandiseRefundsPaise || 0;
    // Net Merchandise Sales = Gross Merchandise Sales - Discounts - Refunds
    const netMerchandiseSalesPaise = Math.max(0, grossSales - discounts - refunds);

    // Recent orders (excluding demo orders)
    const recentOrders = await Order.find(nonDemoFilter)
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    // Top selling products aggregation
    const topProducts = await Order.aggregate([
      { $match: { ...nonDemoFilter, orderStatus: { $in: qualifyingStatuses }, paymentStatus: 'captured' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          title: { $first: '$items.title' },
          image: { $first: '$items.image' },
          unitsSold: { $sum: '$items.quantity' },
          revenuePaise: { $sum: '$items.lineTotalPaise' },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]);

    // Low stock items list (strictly non-demo, non-archived products)
    const lowStockList = await InventoryBalance.find({
      product: { $in: realProductIds },
      $expr: {
        $lte: [
          { $subtract: ['$onHand', { $add: ['$reserved', '$committed', '$unavailable'] }] },
          '$lowStockThreshold',
        ],
      },
    })
      .populate('product', 'title slug coverImage')
      .populate('variant', 'size colorName colorHex')
      .sort({ updatedAt: -1 })
      .limit(6)
      .lean();

    // Pending customer requests
    const pendingCustomerRequests = await CustomerRequest.find({
      status: { $in: ['open', 'in_progress'] },
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Daily revenue trends for sales chart (last 14 days)
    const trendCutoff = new Date();
    trendCutoff.setDate(trendCutoff.getDate() - 14);

    const dailyTrends = await Order.aggregate([
      {
        $match: {
          ...nonDemoFilter,
          createdAt: { $gte: trendCutoff },
          orderStatus: { $in: qualifyingStatuses },
          paymentStatus: 'captured',
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } },
          grossSalesPaise: { $sum: '$subtotalPaise' },
          ordersCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      // Core financial metrics
      totalOrders: stats.totalOrders || ordersPlaced || 0,
      grossMerchandiseSalesPaise: grossSales,
      totalDiscountsPaise: discounts,
      merchandiseRefundsPaise: refunds,
      netMerchandiseSalesPaise,
      totalCollectedPaise: stats.totalCollectedPaise || 0,
      demoOrdersCount,
      draftProductsCount: draftProducts.length,
      draftProducts,
      totalShippingPaise: stats.totalShippingPaise || 0,
      totalTaxPaise: stats.totalTaxPaise || 0,
      unitsSold: stats.unitsSold || 0,

      // Customer statistics
      totalCustomers,
      newCustomers,

      // Order flow counts
      ordersPlaced,
      paidOrdersCount,
      pendingPaymentsCount,
      awaitingPackingCount,
      shippedOrdersCount,
      deliveredOrdersCount,
      cancellationRequestsCount,
      returnRequestsCount,

      // Inventory alerts
      lowStockVariantsCount: lowStockCount,
      outOfStockVariantsCount: outOfStockCount,
      failedReconciliationsCount,

      // Visual feeds & tables
      recentOrders,
      topProducts,
      lowStockList,
      pendingCustomerRequests,
      dailyTrends,
    };
  }
}
