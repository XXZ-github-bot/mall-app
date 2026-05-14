import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient();
    // 从握手阶段的 headers 或 auth 中提取 token
    const token = 
      client.handshake.auth?.token || 
      client.handshake.headers?.authorization?.split(' ')[1];

    if (!token) {
      throw new WsException('未授权：缺少 Token');
    }

    try {
      // 验证 token 并将用户信息挂载到 client 上
      const payload = this.jwtService.verify(token, {
        secret: 'campus-market-secret', // 保持与 auth.module 中一致
      });
      client.user = payload;
      return true;
    } catch (err) {
      throw new WsException('未授权：Token 无效或已过期');
    }
  }
}