import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = this.configService.get<number>('SMTP_PORT');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    // Check if configuration is set to default placeholders
    const isMockMode = !user || user === 'your_smtp_user' || !pass || pass === 'your_smtp_password';

    if (isMockMode) {
      this.logger.warn(
        'SMTP configuration is using default placeholders. MailService will run in MOCK mode and print emails to console.',
      );
    } else {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for other ports
        auth: {
          user,
          pass,
        },
      });
    }
  }

  async sendMail(to: string, subject: string, html: string, text: string): Promise<boolean> {
    const from = this.configService.get<string>('SMTP_FROM') || 'Library Vault <noreply@libraryvault.com>';

    if (!this.transporter) {
      this.logger.log(`[MOCK EMAIL SENT]
To: ${to}
Subject: ${subject}
Text: ${text}`);
      return true;
    }

    try {
      await this.transporter.sendMail({
        from,
        to,
        subject,
        text,
        html,
      });
      this.logger.log(`Email successfully sent to ${to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${error.message}`);
      // Log to console anyway as a fallback
      this.logger.log(`[FALLBACK EMAIL LOG] To: ${to} | Subject: ${subject} | Text: ${text}`);
      return false;
    }
  }

  async sendVerificationCode(to: string, code: string): Promise<boolean> {
    const subject = 'Verify your email - Library Vault';
    const text = `Your verification code is: ${code}. It will expire in 15 minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #1565C0; text-align: center;">Welcome to Library Vault!</h2>
        <p>Thank you for registering. Please verify your email address by entering the following 4-digit code in the app:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 36px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f5f5f5; border-radius: 8px; border: 1px dashed #1565C0; color: #1565C0;">${code}</span>
        </div>
        <p style="color: #666666; font-size: 14px; text-align: center;">This code will expire in 15 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `;
    return this.sendMail(to, subject, html, text);
  }

  async sendPasswordResetCode(to: string, code: string): Promise<boolean> {
    const subject = 'Reset your password - Library Vault';
    const text = `Your password reset code is: ${code}. It will expire in 15 minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #1565C0; text-align: center;">Password Reset Request</h2>
        <p>We received a request to reset your password. Please use the following 4-digit code in the app to proceed with resetting your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 36px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f5f5f5; border-radius: 8px; border: 1px dashed #1565C0; color: #1565C0;">${code}</span>
        </div>
        <p style="color: #666666; font-size: 14px; text-align: center;">This code will expire in 15 minutes. If you did not request a password reset, please ignore this email or contact support.</p>
      </div>
    `;
    return this.sendMail(to, subject, html, text);
  }

  async sendReservationAccepted(to: string, bookTitle: string, dueDate: Date): Promise<boolean> {
    const subject = 'Reservation Accepted - Library Vault';
    const dueDateString = dueDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const text = `Good news! Your reservation for the book "${bookTitle}" has been accepted. Please return the book by ${dueDateString}.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #1565C0; text-align: center;">Reservation Accepted!</h2>
        <p>Good news! The administrator has accepted your reservation for the following book:</p>
        <div style="text-align: center; margin: 30px 0; padding: 15px; background-color: #f5f5f5; border-radius: 8px; border-left: 4px solid #1565C0;">
          <h3 style="margin: 0; color: #333;">${bookTitle}</h3>
        </div>
        <p>You can now pick up your book. Please make sure to return it by <strong>${dueDateString}</strong>.</p>
        <p style="color: #666666; font-size: 14px; text-align: center; margin-top: 30px;">Happy reading!</p>
      </div>
    `;
    return this.sendMail(to, subject, html, text);
  }

  async sendReservationCancelled(to: string, bookTitle: string, cancelledByAdmin: boolean): Promise<boolean> {
    const subject = 'Reservation Cancelled - Library Vault';
    const reason = cancelledByAdmin
      ? 'The administrator has cancelled your reservation.'
      : 'Your reservation has been cancelled.';
    const text = `${reason} Book: "${bookTitle}". The book is now available again.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #E63946; text-align: center;">Reservation Cancelled</h2>
        <p>${reason}</p>
        <div style="text-align: center; margin: 30px 0; padding: 15px; background-color: #f5f5f5; border-radius: 8px; border-left: 4px solid #E63946;">
          <h3 style="margin: 0; color: #333;">${bookTitle}</h3>
        </div>
        <p>The book is now available for other readers.</p>
      </div>
    `;
    return this.sendMail(to, subject, html, text);
  }

  async sendReservationReturned(to: string, bookTitle: string): Promise<boolean> {
    const subject = 'Book Returned - Library Vault';
    const text = `Your book "${bookTitle}" has been marked as returned. Thank you!`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #1565C0; text-align: center;">Book Returned</h2>
        <p>Your book <strong>${bookTitle}</strong> has been marked as returned. Thank you for using Library Vault!</p>
      </div>
    `;
    return this.sendMail(to, subject, html, text);
  }
}
