import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChatService } from './chat.service';

@Controller('chat')
@UseGuards(AuthGuard('jwt'))
export class ChatController {
  constructor(private chatService: ChatService) {}

  /**
   * 1. 获取或创建会话
   * 对应前端：request.post('/chat/room', { productId, sellerId })
   */
  @Post('room')
  getOrCreateRoom(@Body() body: any, @Req() req: any) {
    // req.user.userId 是从 JWT 中解析出来的当前登录买家 ID
    return this.chatService.getOrCreateConversation(
      req.user.userId,
      body.sellerId,
      body.productId,
    );
  }

  /**
   * 2. 获取当前用户的所有会话列表（用于消息中心）
   * 对应前端：request.get('/chat/list')
   */
  @Get('list')
  getUserConversations(@Req() req: any) {
    return this.chatService.getUserConversations(req.user.userId);
  }

  /**
   * 3. 发送消息
   * 对应前端：request.post('/chat/send', { conversationId, content })
   */
  @Post('send')
  sendMessage(@Body() body: any, @Req() req: any) {
    return this.chatService.sendMessage(
      body.conversationId,
      req.user.userId,
      body.content,
    );
  }

  /**
   * 4. 获取某个会话的所有历史消息
   * 对应前端：request.get(`/chat/messages/${conversationId}`)
   */
  @Get('messages/:id')
  getMessages(@Param('id') id: string) {
    return this.chatService.getMessages(Number(id));
  }

  /**
   * 5. 标记消息为已读
   */
  @Post('read/:id')
  markAsRead(@Param('id') id: string, @Req() req: any) {
    return this.chatService.markAsRead(Number(id), req.user.userId);
  }
}