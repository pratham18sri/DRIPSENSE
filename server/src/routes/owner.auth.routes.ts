import { Router, Request, Response } from 'express';
import { AuthService } from '../services/AuthService.js';
import { OwnerAuthService } from '../services/OwnerAuthService.js';
import { requireOwner, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validation.js';
import {
  LoginSchema,
  MFAEnrollVerifySchema,
  MFALoginVerifySchema,
} from '../../../shared/src/schemas/index.js';

const router = Router();

router.post('/login', validateBody(LoginSchema), async (req: Request, res: Response) => {
  try {
    const user = await AuthService.login({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    if (user.role !== 'OWNER') {
      return res.status(403).json({ error: 'Access denied. Account does not have owner privileges.' });
    }

    // Check if MFA is enabled
    if (user.mfaEnabled) {
      req.session.tempMfaUserId = user._id.toString();
      return res.json({
        requiresMfa: true,
        message: 'Two-factor authentication code required.',
      });
    }

    req.session.userId = user._id.toString();
    req.session.role = 'OWNER';
    req.session.mfaAuthenticated = false;

    req.session.save((saveErr) => {
      if (saveErr) {
        return res.status(500).json({ error: 'Failed to persist session' });
      }

      res.json({
        requiresMfa: false,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          mfaEnabled: user.mfaEnabled,
        },
      });
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

router.post('/mfa/verify', async (req: Request, res: Response) => {
  try {
    const userId = req.session?.tempMfaUserId;
    const { code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({ error: 'MFA session expired or missing code.' });
    }

    await OwnerAuthService.verifyTotp(userId, code);

    req.session.userId = userId;
    req.session.role = 'OWNER';
    req.session.mfaAuthenticated = true;
    req.session.tempMfaUserId = undefined;

    res.json({
      message: 'MFA verification successful.',
      success: true,
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

router.post('/mfa/setup', requireOwner, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { secret, qrCodeUrl } = await OwnerAuthService.setupMfa(req.user!._id.toString());
    res.json({ secret, qrCodeUrl });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/mfa/confirm', requireOwner, validateBody(MFAEnrollVerifySchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { recoveryCodes } = await OwnerAuthService.confirmMfaEnrollment(
      req.user!._id.toString(),
      req.body.code
    );
    res.json({
      message: 'MFA successfully activated. Keep your recovery codes safe.',
      recoveryCodes,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie('forme.sid');
    res.json({ message: 'Owner signed out.' });
  });
});

router.get('/me', requireOwner, (req: AuthenticatedRequest, res: Response) => {
  res.json({
    user: {
      _id: req.user!._id,
      name: req.user!.name,
      email: req.user!.email,
      role: req.user!.role,
      mfaEnabled: req.user!.mfaEnabled,
    },
  });
});

export default router;
