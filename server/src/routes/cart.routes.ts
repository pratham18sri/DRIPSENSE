import { Router, Request, Response } from 'express';
import { CartService } from '../services/CartService.js';
import { validateBody } from '../middleware/validation.js';
import {
  CartAddSchema,
  CartUpdateSchema,
  CouponApplySchema,
} from '../../../shared/src/schemas/index.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const userId = req.session?.userId;

    const { cart, guestToken: activeGuestToken } = await CartService.getOrCreateCart({
      guestToken,
      userId,
    });

    if (activeGuestToken) {
      res.setHeader('x-guest-token', activeGuestToken);
    }
    res.json({ cart, guestToken: activeGuestToken });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/items', validateBody(CartAddSchema), async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const userId = req.session?.userId;

    const { cart, guestToken: activeGuestToken } = await CartService.getOrCreateCart({ guestToken, userId });
    const updated = await CartService.addItem({
      cartId: cart._id,
      variantId: req.body.variantId,
      quantity: req.body.quantity,
    });

    if (activeGuestToken) {
      res.setHeader('x-guest-token', activeGuestToken);
    }
    res.json({ cart: updated, guestToken: activeGuestToken });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/items', validateBody(CartUpdateSchema), async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const userId = req.session?.userId;

    const { cart } = await CartService.getOrCreateCart({ guestToken, userId });
    const updated = await CartService.updateQuantity({
      cartId: cart._id,
      variantId: req.body.variantId,
      quantity: req.body.quantity,
    });

    res.json({ cart: updated });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/items/:variantId', async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const userId = req.session?.userId;

    const { cart } = await CartService.getOrCreateCart({ guestToken, userId });
    const updated = await CartService.removeItem(cart._id, req.params.variantId as string);

    res.json({ cart: updated });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/coupon', validateBody(CouponApplySchema), async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const userId = req.session?.userId;

    const { cart } = await CartService.getOrCreateCart({ guestToken, userId });
    const updated = await CartService.applyCoupon(cart._id, req.body.code);

    res.json({ cart: updated });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/coupon', async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const userId = req.session?.userId;

    const { cart } = await CartService.getOrCreateCart({ guestToken, userId });
    const updated = await CartService.applyCoupon(cart._id, undefined);

    res.json({ cart: updated });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/', async (req: Request, res: Response) => {
  try {
    const guestToken = req.headers['x-guest-token'] as string;
    const userId = req.session?.userId;

    const { cart } = await CartService.getOrCreateCart({ guestToken, userId });
    const updated = await CartService.clearCart(cart._id);

    res.json({ cart: updated });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
