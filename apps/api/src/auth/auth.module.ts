import { Module } from '@nestjs/common';
import { AccessTokenGuard } from './access-token.guard';
import { AuditService } from './audit.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwksController } from './jwks.controller';
import { FETCH, PasswordService } from './password.service';
import { TokenService } from './token.service';
import { VerificationCodeService } from './verification-code.service';

@Module({
  controllers: [AuthController, JwksController],
  providers: [
    AuthService,
    AuditService,
    PasswordService,
    TokenService,
    VerificationCodeService,
    AccessTokenGuard,
    { provide: FETCH, useValue: globalThis.fetch },
  ],
  exports: [TokenService, PasswordService, AuditService, AccessTokenGuard],
})
export class AuthModule {}
