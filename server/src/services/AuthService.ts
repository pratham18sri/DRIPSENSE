import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Types } from 'mongoose';
import {
  User,
  IUser,
  VerificationToken,
  PasswordResetToken,
  Address,
  IAddress,
} from '../models/index.js';
import { AuditService } from './AuditService.js';
import { NotificationService } from './NotificationService.js';

export class AuthService {
  static async register(data: {
    name: string;
    email: string;
    password: string;
    marketingConsent?: boolean;
    ipAddress?: string;
  }): Promise<{ user: IUser; verificationToken: string }> {
    const existing = await User.findOne({ email: data.email.toLowerCase().trim() });
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await User.create({
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash,
      role: 'CUSTOMER', // Server always assigns CUSTOMER role for public registration
      isEmailVerified: false,
      mfaEnabled: false,
    });

    // Create verification token (expires in 24 hours)
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    await VerificationToken.create({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      used: false,
    });

    await NotificationService.sendVerificationEmail(user.email, user.name, rawToken);

    await AuditService.log({
      action: 'CUSTOMER_REGISTER',
      actorId: user._id,
      actorEmail: user.email,
      actorRole: 'CUSTOMER',
      ipAddress: data.ipAddress,
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email, name: user.name },
    });

    return { user, verificationToken: rawToken };
  }

  static async verifyEmail(token: string): Promise<boolean> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = await VerificationToken.findOne({
      tokenHash,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      throw new Error('Verification token is invalid or has expired.');
    }

    record.used = true;
    await record.save();

    await User.findByIdAndUpdate(record.userId, { isEmailVerified: true });
    return true;
  }

  static async login(data: {
    email: string;
    password: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<IUser> {
    const user = await User.findOne({ email: data.email.toLowerCase().trim() });
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    if (user.isBlocked) {
      throw new Error(
        user.blockedReason
          ? `Account suspended: ${user.blockedReason}`
          : 'This account has been suspended. Please contact store support.'
      );
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new Error('Account temporarily locked due to repeated failed attempts. Please try again later.');
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min lockout
      }
      await user.save();
      throw new Error('Invalid email or password.');
    }

    // Reset failed login attempts on success
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLoginAt = new Date();
    user.recentAuthAt = new Date();
    await user.save();

    return user;
  }

  static async requestPasswordReset(email: string): Promise<void> {
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    // Always return generic response to prevent account enumeration
    if (!user) return;

    // Invalidate existing reset tokens
    await PasswordResetToken.updateMany({ userId: user._id, used: false }, { used: true });

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      used: false,
    });

    await NotificationService.sendPasswordResetEmail(user.email, rawToken);
  }

  static async resetPassword(token: string, newPass: string): Promise<boolean> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = await PasswordResetToken.findOne({
      tokenHash,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      throw new Error('Password reset token is invalid or has expired.');
    }

    record.used = true;
    await record.save();

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(newPass, salt);

    await User.findByIdAndUpdate(record.userId, { passwordHash });
    return true;
  }

  static async getAddresses(userId: string): Promise<IAddress[]> {
    return Address.find({ userId: new Types.ObjectId(userId) }).sort({ isDefault: -1, createdAt: -1 });
  }

  static async addAddress(userId: string, data: any): Promise<IAddress> {
    if (data.isDefault) {
      await Address.updateMany({ userId: new Types.ObjectId(userId) }, { isDefault: false });
    }
    return Address.create({ ...data, userId: new Types.ObjectId(userId) });
  }

  static async deleteAddress(userId: string, addressId: string): Promise<boolean> {
    const res = await Address.deleteOne({ _id: new Types.ObjectId(addressId), userId: new Types.ObjectId(userId) });
    return res.deletedCount > 0;
  }
}
