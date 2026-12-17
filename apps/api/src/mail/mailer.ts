import { Inject, Injectable, Logger } from '@nestjs/common';
import { ENV } from '../config/config.module';
import type { Env } from '../config/env';

export const MAILER = Symbol('MAILER');

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

/**
 * Provedor de desenvolvimento: escreve o e-mail no log.
 * Em produção não registra o conteúdo (que contém códigos) e avisa que falta um provedor real.
 */
@Injectable()
export class ConsoleMailer implements Mailer {
  private readonly logger = new Logger('Mailer');

  constructor(@Inject(ENV) private readonly env: Env) {}

  send(message: MailMessage): Promise<void> {
    if (this.env.NODE_ENV === 'production') {
      this.logger.error('Nenhum provedor de e-mail configurado; mensagem descartada.');
    } else {
      this.logger.log(`Para: ${message.to} | ${message.subject}\n${message.text}`);
    }
    return Promise.resolve();
  }
}
