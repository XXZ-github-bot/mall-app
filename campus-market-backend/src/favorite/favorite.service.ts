import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoriteService {
  constructor(private prisma: PrismaService) {}

  // 收藏 / 取消收藏
  async toggleFavorite(userId: number, productId: number) {
    const exist = await this.prisma.favorite.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (exist) {
      await this.prisma.favorite.delete({ where: { id: exist.id } });
      return { message: '已取消收藏', isFavorite: false };
    }

    await this.prisma.favorite.create({
      data: { userId, productId },
    });
    return { message: '收藏成功', isFavorite: true };
  }

  // 获取收藏列表
  findAll(userId: number) {
    return this.prisma.favorite.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}