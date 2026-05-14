import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
} from '@nestjs/websockets';

import { UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { WsJwtGuard } from '../auth/ws-jwt.guard';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
// ⭐ 引入专属 Guard，拦截非法 WebSocket 请求
@UseGuards(WsJwtGuard)
export class ChatGateway {
  constructor(private chatService: ChatService) {}

  @WebSocketServer()
  server: Server;

  // 用户加入聊天室
  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @MessageBody() roomId: string,
    @ConnectedSocket() client: any, // 改为 any 方便读取挂载的 user
  ) {
    client.join(roomId);
    return {
      message: '加入聊天室成功',
    };
  }

  // 发送消息
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: any,
  ) {

    console.log('收到的数据:', data);

    // ⭐ 核心改变：senderId 不再由客户端决定，而是从 JWT 解析后的 user 对象中安全提取
    const currentUserId = client.user.userId;

    const message = await this.chatService.sendMessage(
      data.conversationId,
      currentUserId, // 使用提取的 userId
      data.content,
    );

    this.server.to(data.roomId).emit('newMessage', message);

    return message;
  }

  // 处理已读回执
  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @MessageBody() data: { conversationId: number },
    @ConnectedSocket() client: any,
  ) {
    const currentUserId = client.user.userId;

    // 1. 更新数据库状态
    await this.chatService.markAsRead(data.conversationId, currentUserId);

    // 2. 广播给房间内的其他人（通知对方：你的消息已经被读了）
    const roomName = `conversation_${data.conversationId}`;
    this.server.to(roomName).emit('messagesRead', {
      conversationId: data.conversationId,
      readerId: currentUserId, // 告诉前端是谁已读了消息
    });

    return { status: 'success', message: '已标记为已读' };
  }
}
