import { Router, Request, Response } from 'express';
import { AuthService } from '../services/AuthService.js';
import { CartService } from '../services/CartService.js';
import { validateBody } from '../middleware/validation.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import {
  RegisterSchema,
  LoginSchema,
  PasswordResetRequestSchema,
  PasswordResetSchema,
  VerifyEmailSchema,
  AddressSchema,
} from '../../../shared/src/schemas/index.js';

const router = Router();

router.post('/register', validateBody(RegisterSchema), async (req: Request, res: Response) => {
  try {
    const { user, verificationToken } = await AuthService.register({
      ...req.body,
      ipAddress: req.ip,
    });

    // Auto sign-in to session
    req.session.userId = user._id.toString();
    req.session.role = user.role;

    // Merge guest cart if token provided
    const guestToken = req.headers['x-guest-token'] as string;
    if (guestToken) {
      await CartService.mergeGuestCart(guestToken, user._id.toString());
    }

    res.status(201).json({
      message: 'Registration successful. A verification link has been sent to your email.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      // In local dev mode we provide verification token for test automation
      ...(process.env.NODE_ENV === 'development' ? { _devVerificationToken: verificationToken } : {}),
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', validateBody(LoginSchema), async (req: Request, res: Response) => {
  try {
    const user = await AuthService.login({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    req.session.userId = user._id.toString();
    req.session.role = user.role;

    // Merge guest cart if token provided
    const guestToken = req.headers['x-guest-token'] as string;
    if (guestToken) {
      await CartService.mergeGuestCart(guestToken, user._id.toString());
    }

    res.json({
      message: 'Signed in successfully.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Could not log out' });
    res.clearCookie('forme.sid');
    res.json({ message: 'Signed out successfully.' });
  });
});

router.get('/me', async (req: AuthenticatedRequest, res: Response) => {
  if (!req.session?.userId) {
    return res.json({ user: null });
  }
  try {
    const user = await (await import('../models/index.js')).User.findById(req.session.userId);
    if (!user || user.isBlocked) return res.json({ user: null });
    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        mfaEnabled: user.mfaEnabled,
      },
    });
  } catch {
    res.json({ user: null });
  }
});

router.post('/verify-email', validateBody(VerifyEmailSchema), async (req: Request, res: Response) => {
  try {
    await AuthService.verifyEmail(req.body.token);
    res.json({ message: 'Email verified successfully.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/forgot-password', validateBody(PasswordResetRequestSchema), async (req: Request, res: Response) => {
  try {
    await AuthService.requestPasswordReset(req.body.email);
    res.json({ message: 'If an account exists with this email, a reset link has been dispatched.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/reset-password', validateBody(PasswordResetSchema), async (req: Request, res: Response) => {
  try {
    await AuthService.resetPassword(req.body.token, req.body.password);
    res.json({ message: 'Password has been reset successfully. Please sign in with your new password.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/addresses', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const addresses = await AuthService.getAddresses(req.user!._id.toString());
    res.json({ addresses });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/addresses', requireAuth, validateBody(AddressSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const address = await AuthService.addAddress(req.user!._id.toString(), req.body);
    res.status(201).json({ address });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/addresses/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await AuthService.deleteAddress(req.user!._id.toString(), req.params.id as string);
    res.json({ message: 'Address removed.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
