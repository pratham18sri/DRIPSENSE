import { Router, Request, Response } from 'express';
import { PaymentService } from '../services/PaymentService.js';
import { validateBody } from '../middleware/validation.js';
import { PaymentSimulateSchema } from '../../../shared/src/schemas/index.js';

const router = Router();

router.post('/simulate', validateBody(PaymentSimulateSchema), async (req: Request, res: Response) => {
  try {
    // Simulator check: must not run in live production
    if (process.env.NODE_ENV === 'production' && process.env.PAYMENT_MODE !== 'simulator') {
      return res.status(403).json({ error: 'Payment simulator is disabled in production.' });
    }

    const { cartId } = req.body;
    const result = await PaymentService.simulatePayment({
      orderReference: req.body.orderReference,
      outcome: req.body.outcome,
      cartId,
    });

    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/razorpay/verify', async (req: Request, res: Response) => {
  try {
    const { orderReference, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const isValid = PaymentService.verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      return res.status(400).json({ error: 'Invalid payment signature verification.' });
    }

    // Capture payment and commit stock
    const result = await PaymentService.simulatePayment({
      orderReference,
      outcome: 'success',
      cartId: req.body.cartId,
    });

    res.json({ success: true, message: 'Razorpay payment verified and captured.', order: result.order });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
