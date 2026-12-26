import { Router, Request, Response } from 'express';
import { OrderService } from '../services/OrderService.js';
import { CartService } from '../services/CartService.js';
import { PricingService } from '../services/PricingService.js';
import { validateBody } from '../middleware/validation.js';
import { normalizePhone } from '../utils/phone.js';
import { CheckoutInitiateSchema } from '../../../shared/src/schemas/index.js';

const router = Router();

// Validate checkout inputs and recalculate totals
router.post('/validate', validateBody(CheckoutInitiateSchema), async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const customerId = req.session?.userId;
    const { cart } = await CartService.getOrCreateCart({ guestToken, userId: customerId });

    if (!cart.items || cart.items.length === 0) {
      return res.status(400).json({ error: 'Your shopping bag is currently empty.' });
    }

    const phoneNorm = normalizePhone(req.body.customerPhone);
    if (!phoneNorm.isValid) {
      return res.status(400).json({
        error: 'Invalid phone number format. Please provide a valid number with country code.',
      });
    }

    res.json({
      valid: true,
      normalizedPhone: phoneNorm.formatted,
      calculation: cart.totals,
      items: cart.items,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Create checkout order and reserve inventory atomically
async function handleCheckoutCreate(req: Request, res: Response) {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const customerId = req.session?.userId;

    const { cart } = await CartService.getOrCreateCart({ guestToken, userId: customerId });

    if (!cart.items || cart.items.length === 0) {
      return res.status(400).json({ error: 'Your shopping bag is currently empty.' });
    }

    const phoneNorm = normalizePhone(req.body.customerPhone);
    if (!phoneNorm.isValid) {
      return res.status(400).json({
        error: 'Please provide a valid phone number with country code (e.g. +91 98765 43210).',
      });
    }

    const paymentMethod =
      (req.body.paymentMethod as any) ||
      (process.env.PAYMENT_MODE === 'razorpay' ? 'razorpay' : 'simulator');

    const normalizedAddress = {
      ...req.body.shippingAddress,
      phone: phoneNorm.e164,
    };

    const { order, paymentAttempt } = await OrderService.createOrderFromCart({
      cartId: cart._id,
      customerName: req.body.customerName,
      customerEmail: req.body.customerEmail,
      customerPhone: phoneNorm.e164,
      shippingAddress: normalizedAddress,
      billingAddress: req.body.billingAddress,
      deliveryOption: req.body.deliveryOption,
      paymentMethod,
      notes: req.body.notes,
      customerId,
    });

    res.status(201).json({
      order: {
        _id: order._id,
        orderReference: order.orderReference,
        totalPaise: order.totalPaise,
        currency: order.currency,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
      },
      paymentAttempt,
      cartId: cart._id,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

router.post('/create', validateBody(CheckoutInitiateSchema), handleCheckoutCreate);
router.post('/initiate', validateBody(CheckoutInitiateSchema), handleCheckoutCreate);

export default router;
