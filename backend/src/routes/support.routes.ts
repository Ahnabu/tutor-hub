import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validateRequest } from '../middlewares/validate.js';
import { authLimiter } from '../middlewares/rateLimit.js';
import { EmailService } from '../services/email.service.js';
import { env } from '../config/env.js';

const contactSupportSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().email('Valid email address is required'),
    phone: z.string().trim().max(30).optional(),
    subject: z.string().trim().min(3, 'Subject is required').max(150),
    message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
    source: z.enum(['web', 'mobile']).optional().default('web'),
  })
  .strict();

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const router = Router();

router.post(
  '/contact',
  authLimiter,
  validateRequest({ body: contactSupportSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, email, phone, subject, message, source } = req.body as z.infer<
        typeof contactSupportSchema
      >;

      const recipient = (env.SMTP_USER || '').trim().replace(/^["']+|["']+$/g, '') || env.ADMIN_EMAIL;
      const emailSubject = `[TutorHub ${source === 'mobile' ? 'App' : 'Web'} Contact] ${subject}`;

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
          <h2 style="color: #059669; margin-bottom: 12px;">New TutorHub Contact Message</h2>
          <p><strong>Source:</strong> ${escapeHtml(source.toUpperCase())}</p>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          ${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ''}
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
          <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(message)}</p>
        </div>
      `;

      const text = [
        `New TutorHub Contact Message (${source.toUpperCase()})`,
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : null,
        `Subject: ${subject}`,
        '',
        message,
      ]
        .filter(Boolean)
        .join('\n');

      await EmailService.enqueue(recipient, emailSubject, html, text);

      res.status(200).json({
        success: true,
        message: 'Your message has been sent successfully. We will reply shortly.',
      });
    } catch (err) {
      next(err);
    }
  }
);

export const supportRoutes = router;
