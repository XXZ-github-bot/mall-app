import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  // 1. 创建订单
  async createOrder(userId: number, productId: number, negotiatedPrice: number) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) throw new BadRequestException('商品不存在');
    if (product.sellerId === userId) throw new BadRequestException('不能购买自己发布的商品');
    if (product.status !== 'APPROVED') throw new BadRequestException('该商品当前不可购买');

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          buyerId: userId,      // ⭐ 修复 TS18004：这里不能简写，必须赋值
          sellerId: product.sellerId,
          productId,
          title: product.title,
          price: negotiatedPrice,
          status: 'PENDING',
        },
      });

      await tx.product.update({
        where: { id: productId },
        data: { status: 'OFFLINE' },
      });

      return { message: '订单创建成功', order };
    });
  }

  // 2. 买家查询订单
  async findByBuyer(userId: number) { // ⭐ 确保方法名叫 findByBuyer
    return this.prisma.order.findMany({
      where: { buyerId: userId }, // ⭐ 修复 TS2353：使用 buyerId 字段
      include: { 
        product: true, 
        seller: { select: { username: true, nickname: true } } 
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 3. 卖家查询订单
  async findBySeller(userId: number) { // ⭐ 确保方法名叫 findBySeller
    return this.prisma.order.findMany({
      where: { sellerId: userId },
      include: {
        product: true,
        // ⭐ 修复 TS2353：在关系中，我们定义的是 buyer 而不是 user
        buyer: { select: { id: true, username: true, nickname: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 4. 确认收货
  async completeOrder(orderId: number, userId: number) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new BadRequestException('订单不存在');
    
    // ⭐ 修复 TS2339：Order 对象里现在只有 buyerId
    if (order.buyerId !== userId) throw new BadRequestException('无权限');
    if (order.status !== 'PENDING') throw new BadRequestException('状态异常');

    return this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: 'COMPLETED' },
      });
      await tx.product.update({
        where: { id: order.productId },
        data: { status: 'SOLD' },
      });
      return { message: '交易完成', order: updatedOrder };
    });
  }

  // 5. 取消订单
  async cancelOrder(orderId: number, userId: number) {
    const order = await this.prisma.order.findUnique({ 
      where: { id: orderId },
      include: { product: true }
    });
    if (!order) throw new BadRequestException('订单不存在');
    
    // ⭐ 修复 TS2339：权限检查使用新的字段名
    if (order.buyerId !== userId && order.product.sellerId !== userId) {
      throw new BadRequestException('无权限');
    }

    return this.prisma.$transaction(async (tx) => {
      const cancelledOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: 'CANCELLED' },
      });
      await tx.product.update({
        where: { id: order.productId },
        data: { status: 'APPROVED' },
      });
      return { message: '订单已取消', order: cancelledOrder };
    });
  }
}