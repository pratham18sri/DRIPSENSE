import { AuditLog } from '../models/index.js';
import { Types } from 'mongoose';

export class AuditService {
  static async log(params: {
    action: string;
    actorId?: Types.ObjectId | string;
    actorEmail?: string;
    actorRole?: string;
    ipAddress?: string;
    userAgent?: string;
    resourceType: string;
    resourceId?: string;
    details?: any;
  }): Promise<void> {
    try {
      await AuditLog.create({
        action: params.action,
        actorId: params.actorId ? new Types.ObjectId(params.actorId) : undefined,
        actorEmail: params.actorEmail,
        actorRole: params.actorRole || 'OWNER',
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        details: params.details,
      });
    } catch (err) {
      console.error('Failed to write audit log:', err);
    }
  }
}
