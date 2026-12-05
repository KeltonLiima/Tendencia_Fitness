import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;

  constructor(private readonly config: ConfigService) {
    const smtpUrl = this.config.get<string>('SMTP_URL');
    const host = this.config.get<string>('SMTP_HOST');
    if (smtpUrl) {
      this.transporter = nodemailer.createTransport(smtpUrl);
    } else if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.config.get<string>('SMTP_PORT') ?? 587),
        secure: Number(this.config.get<string>('SMTP_PORT') ?? 587) === 465,
        auth: this.config.get<string>('SMTP_USER')
          ? {
              user: this.config.get<string>('SMTP_USER'),
              pass: this.config.get<string>('SMTP_PASS'),
            }
          : undefined,
      });
    } else {
      this.transporter = null;
    }
  }

  async sendPasswordReset(to: string, name: string, resetUrl: string): Promise<void> {
    if (!this.transporter) {
      if (this.config.get<string>('NODE_ENV') === 'production') {
        this.logger.error('SMTP não configurado. Não foi possível enviar o e-mail de recuperação.');
      } else {
        this.logger.warn(`SMTP não configurado. Link de recuperação (desenvolvimento): ${resetUrl}`);
      }
      throw new ServiceUnavailableException('O envio de e-mails está indisponível no momento. Tente novamente mais tarde.');
    }

    const from = this.config.get<string>('SMTP_FROM') ?? 'Tendência Fitness <no-reply@localhost>';
    const safeName = name.replace(/[<>&"]/g, '');

    try {
      await this.transporter.sendMail({
      from,
      to,
      subject: 'Recuperação de senha — Tendência Fitness',
      text: `Olá, ${name}!\n\nRecebemos uma solicitação para redefinir sua senha.\nAcesse o link abaixo (válido por 1 hora):\n${resetUrl}\n\nSe você não solicitou, ignore este e-mail.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px; color: #2f2937;">
          <h1 style="font-size: 24px; color: #7c5ce6;">Tendência Fitness</h1>
          <p>Olá, ${safeName}!</p>
          <p>Recebemos uma solicitação para redefinir sua senha. O link abaixo é válido por 1 hora.</p>
          <p style="margin: 28px 0;">
            <a href="${resetUrl}" style="background: #7c5ce6; color: #fff; padding: 14px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">Redefinir minha senha</a>
          </p>
          <p style="font-size: 13px; color: #6f667a;">Se você não solicitou a alteração, ignore este e-mail.</p>
        </div>
      `,
      });
    } catch (error) {
      this.logger.error('Falha ao enviar e-mail de recuperação.', error instanceof Error ? error.stack : undefined);
      throw new ServiceUnavailableException('Não foi possível enviar o e-mail de recuperação. Verifique a configuração do serviço e tente novamente.');
    }
  }
}
