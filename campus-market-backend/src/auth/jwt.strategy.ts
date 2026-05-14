import { Injectable, UnauthorizedException } from '@nestjs/common'; // ⭐ 修复报错 1：引入 UnauthorizedException
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service'; // ⭐ 修复报错 2：引入 PrismaService (注意检查路径是否匹配你的项目)

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  // ⭐ 修复报错 2：在构造函数中注入 prisma
  constructor(private prisma: PrismaService) { 
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'campus-market-secret', // 建议以后放到环境变量 .env 里
    });
  }

  async validate(payload: any) {
    // 每次验证 Token 时，都去数据库查一下这个用户的最新状态
    const user = await this.prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    // ⭐ 核心逻辑：如果用户被封禁，哪怕 Token 对，也拒绝请求
    if (user.status === 'BANNED') {
      throw new UnauthorizedException('您的账号已被封禁，请联系管理员');
    }

    return {
      userId: user.id,
      username: user.username,
      roles: user.roles,
    };
  }
}