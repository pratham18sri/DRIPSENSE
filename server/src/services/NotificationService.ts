import nodemailer from 'nodemailer';

export class NotificationService {
  private static transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || '127.0.0.1',
    port: Number(process.env.SMTP_PORT) || 1025,
    secure: false,
    tls: {
      rejectUnauthorized: false,
    },
  });

  static async sendVerificationEmail(email: string, name: string, token: string): Promise<void> {
    const verifyUrl = `${process.env.APP_ORIGIN || 'http://localhost:5173'}/verify-email?token=${token}`;
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || '"Drip sense" <concierge@dripsense.com>',
        to: email,
        subject: 'Verify Your Drip sense Account',
        html: `
          <div style="background:#101010; color:#F0EFDA; font-family:sans-serif; padding:40px; max-width:600px; margin:auto;">
            <h1 style="color:#FF1717; letter-spacing:2px; font-size:24px;">DRIP SENSE</h1>
            <p>Hello ${name},</p>
            <p>Welcome to Drip sense. Please confirm your email address by clicking the link below:</p>
            <div style="margin:30px 0;">
              <a href="${verifyUrl}" style="background:#FF1717; color:#ffffff; padding:12px 24px; text-decoration:none; font-weight:bold; letter-spacing:1px; display:inline-block;">VERIFY EMAIL</a>
            </div>
            <p style="color:#A6A59A; font-size:12px;">This link will expire in 24 hours.</p>
          </div>
        `,
      });
    } catch (err: any) {
      console.warn(`[Local Mail] Unable to send email via SMTP (${err.message}). Verification URL: ${verifyUrl}`);
    }
  }

  static async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const resetUrl = `${process.env.APP_ORIGIN || 'http://localhost:5173'}/reset-password?token=${token}`;
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || '"Drip sense" <concierge@dripsense.com>',
        to: email,
        subject: 'Reset Your Drip sense Password',
        html: `
          <div style="background:#101010; color:#F0EFDA; font-family:sans-serif; padding:40px; max-width:600px; margin:auto;">
            <h1 style="color:#FF1717; letter-spacing:2px; font-size:24px;">DRIP SENSE</h1>
            <p>A password reset was requested for your account.</p>
            <div style="margin:30px 0;">
              <a href="${resetUrl}" style="background:#FF1717; color:#ffffff; padding:12px 24px; text-decoration:none; font-weight:bold; letter-spacing:1px; display:inline-block;">RESET PASSWORD</a>
            </div>
            <p style="color:#A6A59A; font-size:12px;">If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
      });
    } catch (err: any) {
      console.warn(`[Local Mail] Unable to send email via SMTP (${err.message}). Reset URL: ${resetUrl}`);
    }
  }

  static async sendOrderConfirmation(order: any): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || '"Drip sense" <concierge@dripsense.com>',
        to: order.customerEmail,
        subject: `Order Confirmed: ${order.orderReference}`,
        html: `
          <div style="background:#101010; color:#F0EFDA; font-family:sans-serif; padding:40px; max-width:600px; margin:auto;">
            <h1 style="color:#FF1717; letter-spacing:2px;">DRIP SENSE</h1>
            <h2>Thank you for your order, ${order.customerName}.</h2>
            <p>Order Reference: <strong>${order.orderReference}</strong></p>
            <p>Total Paid: ₹${(order.totalPaise / 100).toLocaleString('en-IN')}</p>
            <div style="margin-top:20px;">
              <a href="${process.env.APP_ORIGIN || 'http://localhost:5173'}/order-confirmation/${order.orderReference}" style="background:#FF1717; color:#fff; padding:10px 20px; text-decoration:none; font-weight:bold;">VIEW ORDER</a>
            </div>
          </div>
        `,
      });
    } catch (err: any) {
      console.warn(`[Local Mail] Unable to send order confirmation email (${err.message})`);
    }
  }
}
