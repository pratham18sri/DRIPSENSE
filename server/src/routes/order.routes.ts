import { Router, Request, Response } from 'express';
import { OrderService } from '../services/OrderService.js';
import { ReturnService } from '../services/ReturnService.js';
import { CustomerRequestService } from '../services/CustomerRequestService.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validation.js';
import { ReturnRequestCreateSchema, CustomerRequestCreateSchema } from '../../../shared/src/schemas/index.js';

const router = Router();

router.get('/customer', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await OrderService.listOrders({
      customerId: req.user!._id.toString(),
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:reference', async (req: Request, res: Response) => {
  try {
    const emailQuery = req.query.email as string;
    const userId = req.session?.userId;
    const isOwner = req.session?.role === 'OWNER';

    const order = await OrderService.getOrderByReference(
      req.params.reference as string,
      emailQuery,
      userId,
      isOwner
    );

    res.json({ order });
  } catch (err: any) {
    res.status(403).json({ error: err.message });
  }
});

router.post('/:reference/cancel', async (req: Request, res: Response) => {
  try {
    const { reason, email } = req.body;
    const userId = req.session?.userId;
    const isOwner = req.session?.role === 'OWNER';

    // Verify ownership
    const order = await OrderService.getOrderByReference(
      req.params.reference as string,
      email,
      userId,
      isOwner
    );

    const cancelled = await OrderService.cancelOrder(
      order.orderReference,
      reason || 'Customer requested cancellation',
      isOwner ? 'OWNER' : 'CUSTOMER',
      userId
    );

    res.json({ message: 'Order cancelled successfully.', order: cancelled });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/returns', validateBody(ReturnRequestCreateSchema), async (req: Request, res: Response) => {
  try {
    const customerId = req.session?.userId;
    const returnReq = await ReturnService.requestReturn({
      orderReference: req.body.orderReference,
      customerEmail: req.body.customerEmail || (req as any).user?.email,
      items: req.body.items,
      reasonCategory: req.body.reasonCategory,
      customerNotes: req.body.customerNotes,
      type: req.body.type,
      exchangeVariantId: req.body.exchangeVariantId,
      customerId,
    });

    res.status(201).json({ returnRequest: returnReq });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:reference/requests', validateBody(CustomerRequestCreateSchema), async (req: Request, res: Response) => {
  try {
    const customerId = req.session?.userId;
    const request = await CustomerRequestService.createRequest({
      orderReference: req.params.reference as string,
      customerId,
      customerName: req.body.customerName,
      customerEmail: req.body.customerEmail,
      customerPhone: req.body.customerPhone,
      requestType: req.body.requestType,
      description: req.body.description,
      attachments: req.body.attachments,
      proposedAddress: req.body.proposedAddress,
    });
    res.status(201).json({ customerRequest: request });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
