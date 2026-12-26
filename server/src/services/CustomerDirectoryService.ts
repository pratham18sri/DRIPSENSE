import { Types } from 'mongoose';
import { User, Order, Address, ReturnRequest, CustomerRequest } from '../models/index.js';

export class CustomerDirectoryService {
  static async listCustomers(params: {
    type?: 'all' | 'registered' | 'guest';
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const userFilter: any = { role: 'CUSTOMER' };
    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      userFilter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
      ];
    }

    // 1. Fetch registered customers
    const [registeredUsers, totalRegistered] = await Promise.all([
      User.find(userFilter)
        .select('name email phone isEmailVerified isBlocked blockedReason blockedAt isDemoData createdAt lastLoginAt internalNotes')
        .sort({ createdAt: -1 })
        .skip(params.type === 'guest' ? 0 : skip)
        .limit(params.type === 'guest' ? 0 : limit)
        .lean(),
      User.countDocuments(userFilter),
    ]);

    // Attach order statistics for registered customers
    const registeredEmails = registeredUsers.map((u) => u.email.toLowerCase());
    const orderAggregates = await Order.aggregate([
      {
        $match: {
          customerEmail: { $in: registeredEmails },
          paymentStatus: 'captured',
        },
      },
      {
        $group: {
          _id: { $toLower: '$customerEmail' },
          orderCount: { $sum: 1 },
          totalSpendPaise: { $sum: '$totalPaise' },
          lastOrderDate: { $max: '$createdAt' },
        },
      },
    ]);

    const orderStatsMap = new Map<string, any>();
    for (const agg of orderAggregates) {
      orderStatsMap.set(agg._id, agg);
    }

    const formattedRegistered = registeredUsers.map((u) => {
      const stats = orderStatsMap.get(u.email.toLowerCase());
      return {
        _id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone || '—',
        isRegistered: true,
        isEmailVerified: u.isEmailVerified,
        isBlocked: !!u.isBlocked,
        blockedReason: u.blockedReason,
        blockedAt: u.blockedAt,
        isDemoData: !!u.isDemoData,
        orderCount: stats?.orderCount || 0,
        totalSpendPaise: stats?.totalSpendPaise || 0,
        lastOrderDate: stats?.lastOrderDate || null,
        createdAt: u.createdAt,
        internalNotes: u.internalNotes,
      };
    });

    if (params.type === 'registered') {
      return {
        customers: formattedRegistered,
        total: totalRegistered,
        page,
        totalPages: Math.ceil(totalRegistered / limit),
      };
    }

    // 2. Fetch distinct guest purchasers
    const guestFilter: any = {
      $or: [{ isGuest: true }, { customerId: { $exists: false } }, { customerId: null }],
    };
    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      guestFilter.$or = [
        { customerName: { $regex: q, $options: 'i' } },
        { customerEmail: { $regex: q, $options: 'i' } },
        { customerPhone: { $regex: q, $options: 'i' } },
      ];
    }

    const guestAggregates = await Order.aggregate([
      { $match: guestFilter },
      {
        $group: {
          _id: { $toLower: '$customerEmail' },
          name: { $first: '$customerName' },
          phone: { $first: '$customerPhone' },
          orderCount: { $sum: 1 },
          totalSpendPaise: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'captured'] }, '$totalPaise', 0] },
          },
          lastOrderDate: { $max: '$createdAt' },
          firstOrderDate: { $min: '$createdAt' },
        },
      },
      { $sort: { lastOrderDate: -1 } },
    ]);

    // Filter out guests who later registered with the same email
    const registeredEmailSet = new Set(await User.distinct('email'));
    const guestCustomers = guestAggregates
      .filter((g) => !registeredEmailSet.has(g._id))
      .map((g) => ({
        _id: `guest_${Buffer.from(g._id).toString('hex')}`,
        name: g.name,
        email: g._id,
        phone: g.phone || '—',
        isRegistered: false,
        isEmailVerified: false,
        orderCount: g.orderCount,
        totalSpendPaise: g.totalSpendPaise,
        lastOrderDate: g.lastOrderDate,
        createdAt: g.firstOrderDate,
        internalNotes: undefined,
      }));

    if (params.type === 'guest') {
      const pagedGuests = guestCustomers.slice(skip, skip + limit);
      return {
        customers: pagedGuests,
        total: guestCustomers.length,
        page,
        totalPages: Math.ceil(guestCustomers.length / limit),
      };
    }

    // Combined 'all'
    const combined = [...formattedRegistered, ...guestCustomers];
    const pagedCombined = combined.slice(skip, skip + limit);
    return {
      customers: pagedCombined,
      total: combined.length,
      page,
      totalPages: Math.ceil(combined.length / limit),
    };
  }

  static async getCustomerDetails(id: string) {
    let user: any = null;
    let email = '';

    if (id.startsWith('guest_')) {
      // Decode guest email
      const hex = id.replace('guest_', '');
      email = Buffer.from(hex, 'hex').toString('utf8');
    } else {
      user = await User.findById(id).select('-passwordHash -mfaSecret').lean();
      if (user) email = user.email;
    }

    if (!user && !email) {
      throw new Error('Customer record not found.');
    }

    const [orders, returns, requests, addresses] = await Promise.all([
      Order.find({ customerEmail: email.toLowerCase() })
        .sort({ createdAt: -1 })
        .lean(),
      ReturnRequest.find({ customerEmail: email.toLowerCase() })
        .sort({ createdAt: -1 })
        .lean(),
      CustomerRequest.find({ customerEmail: email.toLowerCase() })
        .sort({ createdAt: -1 })
        .lean(),
      user ? Address.find({ userId: user._id }).lean() : [],
    ]);

    const capturedOrders = orders.filter((o) => o.paymentStatus === 'captured');
    const totalSpendPaise = capturedOrders.reduce((sum, o) => sum + o.totalPaise, 0);

    return {
      profile: user
        ? {
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            isRegistered: true,
            isEmailVerified: user.isEmailVerified,
            isBlocked: !!user.isBlocked,
            blockedReason: user.blockedReason,
            blockedAt: user.blockedAt,
            isDemoData: !!user.isDemoData,
            createdAt: user.createdAt,
            lastLoginAt: user.lastLoginAt,
            internalNotes: user.internalNotes,
          }
        : {
            _id: id,
            name: orders[0]?.customerName || 'Guest Purchaser',
            email,
            phone: orders[0]?.customerPhone,
            isRegistered: false,
            isEmailVerified: false,
            createdAt: orders[orders.length - 1]?.createdAt || new Date(),
          },
      stats: {
        orderCount: orders.length,
        capturedOrderCount: capturedOrders.length,
        totalSpendPaise,
        lastOrderDate: orders[0]?.createdAt || null,
      },
      orders,
      returns,
      requests,
      addresses,
    };
  }

  static async updateNotes(userId: string, notes: string) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found.');
    user.internalNotes = notes;
    await user.save();
    return { success: true, internalNotes: user.internalNotes };
  }

  static async setBlockedStatus(params: {
    userId: string;
    isBlocked: boolean;
    reason?: string;
    ownerId: string;
    ownerEmail: string;
  }) {
    const user = await User.findById(params.userId);
    if (!user) throw new Error('Customer account not found.');
    if (user.role === 'OWNER') throw new Error('Cannot block an owner account.');

    if (params.isBlocked && (!params.reason || !params.reason.trim())) {
      throw new Error('A block reason is required.');
    }

    user.isBlocked = params.isBlocked;
    user.blockedReason = params.isBlocked ? params.reason!.trim() : undefined;
    user.blockedAt = params.isBlocked ? new Date() : undefined;
    user.blockedBy = params.isBlocked ? new Types.ObjectId(params.ownerId) : undefined;
    await user.save();

    // Revoke active sessions immediately when blocked
    if (params.isBlocked) {
      const mongoose = (await import('mongoose')).default;
      const db = mongoose.connection.db;
      if (db) {
        await db.collection('sessions').deleteMany({
          session: { $regex: user._id.toString() },
        });
      }
    }

    const { AuditService } = await import('./AuditService.js');
    await AuditService.log({
      action: params.isBlocked ? 'CUSTOMER_BLOCKED' : 'CUSTOMER_UNBLOCKED',
      actorId: params.ownerId,
      actorEmail: params.ownerEmail,
      actorRole: 'OWNER',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email, reason: params.reason },
    });

    return {
      success: true,
      isBlocked: user.isBlocked,
      blockedReason: user.blockedReason,
      blockedAt: user.blockedAt,
    };
  }

  static escapeCsvCell(val: any): string {
    if (val === null || val === undefined) return '""';
    let str = String(val).replace(/"/g, '""');
    // Prevent CSV formula injection (OWASP guideline: escape leading =, +, -, @, \t, \r)
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    return `"${str}"`;
  }

  static async exportCsv(): Promise<string> {
    const { customers } = await this.listCustomers({ limit: 1000 });
    const headers = [
      'Customer ID',
      'Name',
      'Email',
      'Type',
      'Phone',
      'Verified Email',
      'Order Count',
      'Total Spend (INR)',
      'Registered Date',
      'Last Order Date',
    ];

    const rows = customers.map((c) => [
      this.escapeCsvCell(c._id),
      this.escapeCsvCell(c.name),
      this.escapeCsvCell(c.email),
      this.escapeCsvCell(c.isRegistered ? 'Registered' : 'Guest'),
      this.escapeCsvCell(c.phone),
      this.escapeCsvCell(c.isEmailVerified ? 'Yes' : 'No'),
      this.escapeCsvCell(c.orderCount),
      this.escapeCsvCell((c.totalSpendPaise / 100).toFixed(2)),
      this.escapeCsvCell(new Date(c.createdAt).toISOString().split('T')[0]),
      this.escapeCsvCell(c.lastOrderDate ? new Date(c.lastOrderDate).toISOString().split('T')[0] : 'N/A'),
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}
