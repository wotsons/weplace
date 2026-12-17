import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  createListingSchema,
  listListingsQuerySchema,
  type CreateListingInput,
  type ListListingsQuery,
} from '@weplace/shared';
import { AccessTokenGuard, CurrentUser, type AuthUser } from '../auth/access-token.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { ListingsService } from './listings.service';

@ApiTags('listings')
@Controller('listings')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Post()
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  create(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createListingSchema)) body: CreateListingInput,
  ) {
    // O dono vem do token, nunca do corpo da requisição.
    return this.listings.create(user.id, body);
  }

  @Get()
  list(@Query(new ZodValidationPipe(listListingsQuerySchema)) query: ListListingsQuery) {
    return this.listings.list(query);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.listings.findById(id);
  }
}
