import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  // 1. 成为卖家
  async becomeSeller(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user?.roles.includes('SELLER')) {
      return { message: '已经是卖家' };
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        roles: `${user?.roles},SELLER`,
      },
    });

    return {
      message: '已升级为卖家',
      user: updatedUser,
    };
  }

  // 2. 修改个人资料 (合并后的版本，涵盖了所有字段)
  async updateProfile(userId: number, data: { nickname?: string; school?: string; avatar?: string; phone?: string }) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        nickname: data.nickname,
        phone: data.phone,
        school: data.school,
        avatar: data.avatar, // 保留了头像更新能力
      },
    });
  }

  // 3. 获取个人资料详情
  async getProfile(userId: number) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        nickname: true,
        school: true,
        avatar: true,
        phone: true,
        roles: true,
        status: true,
      }
    });
  }
}