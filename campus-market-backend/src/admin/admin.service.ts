import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // 获取待审核商品
  getPendingProducts() {
    return this.prisma.product.findMany({
      where: {
        status: 'PENDING',
      },
    });
  }

  // 通过审核
  approveProduct(id: number) {
    return this.prisma.product.update({
      where: { id },
      data: {
        status: 'APPROVED',
      },
    });
  }

  // 下架商品
  offlineProduct(id: number) {
    return this.prisma.product.update({
      where: { id },
      data: {
        status: 'OFFLINE',
      },
    });
  }
  // 1. 获取所有用户列表 (方便管理)
  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        nickname: true,
        status: true,
        roles: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // 2. 封禁/解封用户 (PRD 2.2.8)
  async updateUserStatus(userId: number, status: 'ACTIVE' | 'BANNED') {
    return this.prisma.user.update({
      where: { id: userId },
      data: { status },
    });
  }
  
  // 3. 改进之前的审核方法：支持填写驳回原因 (PRD 2.1.5)
  async rejectProduct(productId: number, reason: string) {
    return this.prisma.product.update({
      where: { id: productId },
      data: { 
        status: 'REJECTED',
        rejectReason: reason
      },
    });
  }
}
