import { Request, Response, NextFunction } from 'express';
import { User, IUser } from '../models/index.js';

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    role?: 'CUSTOMER' | 'OWNER';
    mfaAuthenticated?: boolean;
    tempMfaUserId?: string;
  }
}

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export async function optionalAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.session && req.session.userId) {
    try {
      const user = await User.findById(req.session.userId);
      if (user && !user.isBlocked) {
        req.user = user;
      } else if (user?.isBlocked) {
        req.session.destroy(() => {});
      }
    } catch (e) {
      // Ignore invalid session user
    }
  }
  next();
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  const user = await User.findById(req.session.userId);
  if (!user) {
    req.session.destroy(() => {});
    return res.status(401).json({ error: 'Session invalid. Please sign in again.' });
  }

  if (user.isBlocked) {
    req.session.destroy(() => {});
    return res.status(403).json({
      error: user.blockedReason
        ? `Account suspended: ${user.blockedReason}`
        : 'Your account has been suspended. Please contact Drip sense support.',
    });
  }

  req.user = user;
  next();
}

export async function requireOwner(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.session || !req.session.userId || req.session.role !== 'OWNER') {
    return res.status(403).json({ error: 'Access forbidden. Owner privileges required.' });
  }

  const user = await User.findById(req.session.userId);
  if (!user || user.role !== 'OWNER') {
    return res.status(403).json({ error: 'Access forbidden. Owner privileges required.' });
  }

  req.user = user;
  next();
}
