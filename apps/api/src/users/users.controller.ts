import { Body, Controller, Delete, Get, HttpCode, NotFoundException, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { deleteAccountSchema, type DeleteAccountInput, type PublicUser } from '@weplace/shared';
import { AccessTokenGuard, CurrentUser, type AuthUser } from '../auth/access-token.guard';
import { AuditService } from '../auth/audit.service';
import { PasswordService } from '../auth/password.service';
import { ReqMeta, type RequestMeta } from '../common/request-meta';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { AuthEventType } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('me')
export class UsersController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  async me(@CurrentUser() authUser: AuthUser): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: authUser.id } });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerifiedAt !== null,
      createdAt: user.createdAt.toISOString(),
    };
  }

  /** Exclusão de conta (LGPD e lojas de apps). Pede a senha de novo. */
  @Delete()
  @HttpCode(204)
  async deleteAccount(
    @CurrentUser() authUser: AuthUser,
    @Body(new ZodValidationPipe(deleteAccountSchema)) body: DeleteAccountInput,
    @ReqMeta() meta: RequestMeta,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: authUser.id } });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    if (!(await this.passwords.verify(user.passwordHash, body.password))) {
      throw new UnauthorizedException('Senha incorreta');
    }
    // O evento fica, sem vínculo com a pessoa (user_id vira NULL na exclusão).
    await this.audit.record(AuthEventType.ACCOUNT_DELETED, user.id, meta);
    await this.prisma.user.delete({ where: { id: user.id } });
  }
}
