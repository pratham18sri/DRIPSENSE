import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import { User, IUser, RecoveryCode } from '../models/index.js';
import { AuditService } from './AuditService.js';

export class OwnerAuthService {
  static async verifyOwnerRole(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user || user.role !== 'OWNER') {
      throw new Error('Access denied. Owner authorization required.');
    }
    return user;
  }

  static async setupMfa(userId: string): Promise<{ secret: string; qrCodeUrl: string }> {
    const user = await this.verifyOwnerRole(userId);
    const secret = speakeasy.generateSecret({
      name: `Drip sense Store Director (${user.email})`,
      issuer: 'Drip sense',
    });

    user.mfaSecret = secret.base32;
    await user.save();

    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url || '');
    return { secret: secret.base32, qrCodeUrl };
  }

  static async confirmMfaEnrollment(userId: string, code: string): Promise<{ recoveryCodes: string[] }> {
    const user = await User.findById(userId).select('+mfaSecret');
    if (!user || !user.mfaSecret) {
      throw new Error('MFA setup not initialized.');
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: code,
      window: 1,
    });

    if (!verified) {
      throw new Error('Invalid verification code. Please check your authenticator app.');
    }

    user.mfaEnabled = true;
    await user.save();

    // Generate 8 single-use recovery codes
    const plainRecoveryCodes: string[] = [];
    await RecoveryCode.deleteMany({ userId: user._id });

    for (let i = 0; i < 8; i++) {
      const code = crypto.randomBytes(4).toString('hex').toUpperCase(); // e.g. "A1B2-C3D4"
      const formatted = `${code.substring(0, 4)}-${code.substring(4)}`;
      plainRecoveryCodes.push(formatted);

      const codeHash = await bcrypt.hash(formatted, 10);
      await RecoveryCode.create({
        userId: user._id,
        codeHash,
        used: false,
      });
    }

    await AuditService.log({
      action: 'MFA_ENROLLED',
      actorId: user._id,
      actorEmail: user.email,
      actorRole: 'OWNER',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email },
    });

    return { recoveryCodes: plainRecoveryCodes };
  }

  static async verifyTotp(userId: string, code: string): Promise<boolean> {
    const user = await User.findById(userId).select('+mfaSecret');
    if (!user || !user.mfaSecret) {
      throw new Error('MFA is not configured for this account.');
    }

    // Try TOTP code first
    const isTotp = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: code,
      window: 1,
    });

    if (isTotp) {
      user.recentAuthAt = new Date();
      await user.save();
      return true;
    }

    // Fallback: check if it matches an unused recovery code
    const recoveryCodes = await RecoveryCode.find({ userId: user._id, used: false });
    for (const rec of recoveryCodes) {
      const isMatch = await bcrypt.compare(code.trim().toUpperCase(), rec.codeHash);
      if (isMatch) {
        rec.used = true;
        rec.usedAt = new Date();
        await rec.save();

        user.recentAuthAt = new Date();
        await user.save();

        await AuditService.log({
          action: 'MFA_RECOVERY_CODE_USED',
          actorId: user._id,
          actorEmail: user.email,
          actorRole: 'OWNER',
          resourceType: 'User',
          resourceId: user._id.toString(),
        });

        return true;
      }
    }

    throw new Error('Invalid authentication code.');
  }

  static checkRecentAuth(user: IUser, maxMinutes = 15): boolean {
    if (!user.recentAuthAt) return false;
    const diff = (Date.now() - new Date(user.recentAuthAt).getTime()) / (1000 * 60);
    return diff <= maxMinutes;
  }
}
