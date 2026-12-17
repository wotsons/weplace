import type { MailMessage } from '../mail/mailer';

export function verificationEmail(to: string, code: string, ttlMinutes: number): MailMessage {
  return {
    to,
    subject: 'Seu código de confirmação do WePlace',
    text: `Seu código é ${code}. Ele vale por ${ttlMinutes} minutos.\nSe não foi você, ignore este e-mail.`,
  };
}

export function alreadyRegisteredEmail(to: string): MailMessage {
  return {
    to,
    subject: 'Tentativa de cadastro no WePlace',
    text:
      'Alguém tentou criar uma conta com este e-mail, mas você já tem cadastro.\n' +
      'Se foi você, entre normalmente ou use "Esqueci minha senha". Se não foi, ignore.',
  };
}

export function passwordResetEmail(to: string, code: string, ttlMinutes: number): MailMessage {
  return {
    to,
    subject: 'Redefinição de senha do WePlace',
    text:
      `Seu código para redefinir a senha é ${code}. Ele vale por ${ttlMinutes} minutos.\n` +
      'Ao redefinir, todas as sessões abertas serão encerradas. Se não foi você, ignore.',
  };
}
