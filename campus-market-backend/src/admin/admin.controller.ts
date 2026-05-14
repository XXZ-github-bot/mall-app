import { 
  Controller, 
  Get, 
  Param, 
  Patch, 
  Req, 
  Body, // ⭐ 修复报错2：引入了 Body
  UseGuards 
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(AuthGuard('jwt'))
export class AdminController {
  constructor(private adminService: AdminService) {}

  // 待审核列表
  @Get('products/pending')
  getPending() {
    return this.adminService.getPendingProducts();
  }

  // 通过
  @Patch('product/:id/approve')
  approve(@Param('id') id: string, @Req() req: any) {
    // 简单的权限拦截
    if (req.user.roles !== 'ADMIN') {
      return { message: '无权限' };
    }
    return this.adminService.approveProduct(Number(id));
  }

  // ⭐ 修复报错1：删除了旧的 reject 方法，只保留这个带 reason 的新方法
  // 审核驳回并说明理由
  @Patch('product/:id/reject')
  rejectProduct(@Param('id') id: string, @Body('reason') reason: string) {
    return this.adminService.rejectProduct(Number(id), reason);
  }

  // 下架
  @Patch('product/:id/offline')
  offline(@Param('id') id: string) {
    return this.adminService.offlineProduct(Number(id));
  }

  // 获取全站用户列表
  @Get('users')
  findAllUsers() {
    return this.adminService.getAllUsers();
  }

  // 封禁用户
  @Patch('user/:id/ban')
  banUser(@Param('id') id: string) {
    return this.adminService.updateUserStatus(Number(id), 'BANNED');
  }

  // 解封用户
  @Patch('user/:id/unban')
  unbanUser(@Param('id') id: string) {
    return this.adminService.updateUserStatus(Number(id), 'ACTIVE');
  }
}