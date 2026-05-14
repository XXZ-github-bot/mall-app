import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  /**
   * 1. 获取或创建会话
   * 利用 @@unique([productId, buyerId, sellerId]) 确保数据唯一
   */
  async getOrCreateConversation(buyerId: number, sellerId: number, productId: number) {
    if (buyerId === sellerId) {
      throw new ForbiddenException('不能与自己发起会话');
    }

    // 使用 upsert：如果存在则返回，不存在则创建
    const conversation = await this.prisma.conversation.upsert({
      where: {
        productId_buyerId_sellerId: {
          productId,
          buyerId,
          sellerId,
        },
      },
      update: {}, // 如果已存在，不更新任何内容
      create: {
        productId,
        buyerId,
        sellerId,
      },
      include: {
        product: { select: { title: true, price: true, image: true } },
        seller: { select: { id: true, nickname: true, avatar: true } },
        buyer: { select: { id: true, nickname: true, avatar: true } },
      },
    });

    return conversation;
  }

  /**
   * 2. 获取用户会话列表
   * 增加：消息预览（最新一条消息）和按更新时间排序
   */
  async getUserConversations(userId: number) {
    return this.prisma.conversation.findMany({
      where: {
        OR: [
          { buyerId: userId },
          { sellerId: userId },
        ],
      },
      include: {
        product: { select: { title: true, image: true } },
        buyer: { select: { id: true, nickname: true, avatar: true } },
        seller: { select: { id: true, nickname: true, avatar: true } },
        // ⭐ 亮点：取最新一条消息用于列表页预览
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: {
        updatedAt: 'desc', // ⭐ 亮点：最新有互动的聊天排在最前面
      },
    });
  }

  /**
   * 3. 发送消息
   * 增加：自动更新会话的 updatedAt 时间
   */
  async sendMessage(conversationId: number, senderId: number, content: string) {
    // 1. 检查会话是否存在
    const conv = await this.prisma.conversation.findUnique({ where: { id: conversationId } });
    if (!conv) throw new NotFoundException('会话不存在');

    // 2. 创建消息并同步更新会话的时间戳（触发 updatedAt 自动更新）
    const [message] = await this.prisma.$transaction([
      this.prisma.message.create({
        data: { conversationId, senderId, content },
      }),
      this.prisma.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() }, // 手动触发更新时间，确保排序准确
      }),
    ]);

    return message;
  }

  /**
   * 4. 获取会话详情消息
   */
  async getMessages(conversationId: number) {
    return this.prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { select: { id: true, nickname: true, avatar: true } },
      },
      orderBy: { createdAt: 'asc' }, // 聊天内容按时间顺序排列
    });
  }

  /**
   * 5. 标记已读
   */
  async markAsRead(conversationId: number, userId: number) {
    return this.prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: { isRead: true },
    });
  }
}