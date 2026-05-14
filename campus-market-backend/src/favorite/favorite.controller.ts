import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FavoriteService } from './favorite.service';

@Controller('favorite')
@UseGuards(AuthGuard('jwt'))
export class FavoriteController {
  constructor(private favoriteService: FavoriteService) {}

  @Post('toggle')
  toggle(@Body() body: { productId: number }, @Req() req: any) {
    return this.favoriteService.toggleFavorite(req.user.userId, body.productId);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.favoriteService.findAll(req.user.userId);
  }
}