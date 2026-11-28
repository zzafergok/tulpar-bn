import { Resend } from 'resend';
import { config } from '@config/index.js';
import { logger } from '@core/logger/logger.js';

export interface SendMailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export interface MailProvider {
  send(input: SendMailInput): Promise<void>;
}

export class MailService implements MailProvider {
  private resendClient: Resend | null = null;

  private getResend(): Resend {
    if (!this.resendClient) {
      if (!config.mail.resendApiKey) {
        throw new Error('RESEND_API_KEY is required when MAIL_PROVIDER=resend');
      }
      this.resendClient = new Resend(config.mail.resendApiKey);
    }
    return this.resendClient;
  }

  async send(input: SendMailInput): Promise<void> {
    if (config.mail.provider === 'console') {
      logger.info({ to: input.to, subject: input.subject }, 'Mail dispatched (console provider)');
      return;
    }

    await this.getResend().emails.send({
      from: `${config.mail.fromName} <${config.mail.from}>`,
      to: Array.isArray(input.to) ? input.to : [input.to],
      subject: input.subject,
      html: input.html,
      ...(input.text ? { text: input.text } : {}),
    });
  }
}
