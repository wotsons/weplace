import { z } from 'zod';

// Comprimento em vez de regras de composição (NIST SP 800-63B).
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

const email = z.email().trim().toLowerCase().max(254);
const password = z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH);
const code = z.string().regex(/^\d{6}$/, 'O código tem 6 dígitos');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(PASSWORD_MAX_LENGTH),
});
export type LoginInput = z.infer<typeof loginSchema>;

// Mobile envia o refresh token no corpo; a web usa cookie httpOnly.
export const refreshSchema = z.object({
  refreshToken: z.string().min(20).max(512).optional(),
});
export type RefreshInput = z.infer<typeof refreshSchema>;

// O cadastro não abre sessão: ela só é criada quando o e-mail é confirmado.
// A senha é exigida junto com o código para impedir a "tomada de conta antes do cadastro":
// só confirma quem recebeu o código E definiu a senha pendente.
export const verifyEmailSchema = z.object({
  email,
  code,
  password: z.string().min(1).max(PASSWORD_MAX_LENGTH),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const resendVerificationSchema = z.object({ email });
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;

export const deleteAccountSchema = z.object({
  password: z.string().min(1).max(PASSWORD_MAX_LENGTH),
});
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  email,
  code,
  newPassword: password,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// Na web (cabeçalho `X-Client-Type: web`) o refresh token vai só em cookie httpOnly
// e não aparece no corpo da resposta.
export interface AuthTokens {
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken?: string;
  refreshTokenExpiresAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
}
