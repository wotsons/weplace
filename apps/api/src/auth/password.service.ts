import { Inject, Injectable, Logger } from '@nestjs/common';
import * as argon2 from 'argon2';
import { createHash } from 'node:crypto';
import { ENV } from '../config/config.module';
import type { Env } from '../config/env';

export const FETCH = Symbol('FETCH');

// Parâmetros mínimos recomendados pela OWASP para argon2id (19 MiB, 2 iterações).
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class PasswordService {
  private readonly logger = new Logger(PasswordService.name);
  private dummyHash?: Promise<string>;

  constructor(
    @Inject(ENV) private readonly env: Env,
    @Inject(FETCH) private readonly fetchFn: typeof fetch,
  ) {}

  hash(password: string): Promise<string> {
    return argon2.hash(password, ARGON2_OPTIONS);
  }

  /**
   * Sem usuário (hash nulo), verifica contra um hash fictício para que
   * "conta inexistente" e "senha errada" levem o mesmo tempo.
   */
  async verify(hash: string | null, password: string): Promise<boolean> {
    const target = hash ?? (await this.getDummyHash());
    const matches = await argon2.verify(target, password).catch(() => false);
    return hash !== null && matches;
  }

  /**
   * Consulta o Have I Been Pwned por k-anonymity: só os 5 primeiros caracteres
   * do SHA-1 saem do servidor; a senha nunca é enviada.
   * Falha aberta: se o serviço estiver fora, o cadastro não é bloqueado.
   */
  async isBreached(password: string): Promise<boolean> {
    if (!this.env.PASSWORD_BREACH_CHECK) return false;

    const sha1 = createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);

    try {
      const res = await this.fetchFn(`https://api.pwnedpasswords.com/range/${prefix}`, {
        headers: { 'Add-Padding': 'true' },
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.text();
      return body.split('\n').some((line) => {
        const [hashSuffix, count] = line.trim().split(':');
        return hashSuffix === suffix && Number(count) > 0;
      });
    } catch (error) {
      this.logger.warn(`Consulta de senha vazada indisponível: ${(error as Error).message}`);
      return false;
    }
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= argon2.hash('dummy-password-for-timing', ARGON2_OPTIONS);
    return this.dummyHash;
  }
}
