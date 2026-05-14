import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcryptjs'; // ⭐ 建议切换为 bcryptjs，兼容性更好
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * 注册逻辑 (PRD 2.2.2)
   */
  async register(dto: RegisterDto) {
    // 1. 检查用户名是否存在
    const existingUser = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (existingUser) {
      // ⭐ 改动：抛出标准异常，Nest 会自动返回 400 状态码
      throw new BadRequestException('用户名已存在');
    }

    // 2. 密码加密 (BCrypt 单向哈希)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    // 3. 创建用户
    const newUser = await this.prisma.user.create({
      data: {
        username: dto.username,
        password: hashedPassword,
        roles: 'BUYER', // 注册默认赋予买家角色
        status: 'ACTIVE', // 默认状态为正常
      },
    });

    return {
      message: '注册成功',
      data: {
        id: newUser.id,
        username: newUser.username,
      },
    };
  }

  /**
   * 登录逻辑 (PRD 2.3.2)
   */
  async login(dto: LoginDto) {
    // 1. 查找用户
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });
  
    // 2. 验证用户是否存在以及密码是否正确
    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }
  
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
  
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    // 3. ⭐ 核心安全加固：登录时检查封禁状态 (PRD 2.2.8)
    if (user.status === 'BANNED') {
      throw new UnauthorizedException('您的账号已被封禁，请联系管理员');
    }
  
    // 4. 生成 token (包含用户 ID、用户名和角色)
    const token = this.jwtService.sign({
      userId: user.id,
      username: user.username,
      roles: user.roles,
    });
  
    // ⭐ 5. 新增：剔除敏感信息。把 password 剥离出来，剩下的存入 userInfo 变量
    const { password, ...userInfo } = user;

    // ⭐ 6. 修改返回值：将 userInfo 连同 token 一起返回给前端
    return {
      message: '登录成功',
      token,
      user: userInfo, // 👈 前端的 res.user 就是这个东西啦！里面包含了 id
    };
  }
}