import {
  Controller,
  Get,
  Req,
  UseGuards,
  Patch,
  Body,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // 1. 升级为卖家
  @UseGuards(AuthGuard('jwt'))
  @Patch('become-seller')
  becomeSeller(@Req() req: any) {
    return this.userService.becomeSeller(req.user.userId);
  }

  // 2. 获取用户信息
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getProfile(@Req() req: any) {
    return this.userService.getProfile(req.user.userId);
  }

  // 3. 修改个人资料
  @UseGuards(AuthGuard('jwt'))
  @Patch('profile')
  updateProfile(
    @Req() req: any, 
    @Body() body: { nickname?: string; phone?: string; school?: string }
  ) {
    // 从 JWT 中获取当前登录用户的 ID 并调用 service
    return this.userService.updateProfile(req.user.userId, body);
  }
} // ⭐ 整个类在这里结束，后面不要再写方法了