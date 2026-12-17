import { Injectable, Logger } from '@nestjs/common';
import type { RequestMeta } from '../common/request-meta';
import { AuthEventType } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

/** Trilha de auditoria de autenticação. Nunca recebe senha, token ou código. */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async record(type: AuthEventType, userId: string | null, meta?: Partial<RequestMeta>): Promise<void> {
    try {
      await this.prisma.authEvent.create({
        data: { type, userId, ip: meta?.ip ?? null, userAgent: meta?.userAgent ?? null },
      });
    } catch (error) {
      // A auditoria não pode derrubar o fluxo principal.
      this.logger.error(`Falha ao registrar evento ${type}: ${(error as Error).message}`);
    }
  }
}
