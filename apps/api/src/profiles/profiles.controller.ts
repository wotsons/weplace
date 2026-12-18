import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  listProfilesQuerySchema,
  upsertProfileSchema,
  type ListProfilesQuery,
  type UpsertProfileInput,
} from '@weplace/shared';
import { AccessTokenGuard, CurrentUser, type AuthUser } from '../auth/access-token.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { ProfilesService } from './profiles.service';

@ApiTags('profiles')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller()
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get('me/profile')
  mine(@CurrentUser() user: AuthUser) {
    return this.profiles.findByUser(user.id, { includeInactive: true });
  }

  @Put('me/profile')
  upsert(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(upsertProfileSchema)) body: UpsertProfileInput,
  ) {
    return this.profiles.upsert(user.id, body);
  }

  @Delete('me/profile')
  @HttpCode(204)
  async remove(@CurrentUser() user: AuthUser) {
    await this.profiles.remove(user.id);
  }

  @Get('profiles')
  list(
    @CurrentUser() user: AuthUser,
    @Query(new ZodValidationPipe(listProfilesQuerySchema)) query: ListProfilesQuery,
  ) {
    return this.profiles.list(user.id, query);
  }

  @Get('profiles/:userId')
  findOne(@Param('userId', new ParseUUIDPipe()) userId: string) {
    return this.profiles.findByUser(userId, { includeInactive: false });
  }
}
