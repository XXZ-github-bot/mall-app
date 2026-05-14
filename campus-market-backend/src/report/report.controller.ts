// src/report/report.controller.ts
import { Body, Controller, Post, Get, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ReportService } from './report.service';

@Controller('report')
@UseGuards(AuthGuard('jwt')) // 必须登录后才能举报 [cite: 1117]
export class ReportController {
  constructor(private reportService: ReportService) {}

  /**
   * 用户提交举报
   * 前端对应：request.post('/report', { targetType, targetId, reason, description })
   */
  @Post()
  async submitReport(@Body() body: any, @Req() req: any) {
    // req.user.userId 是从 JWT 中解析出来的当前登录用户 ID
    return this.reportService.createReport(req.user.userId, body);
  }

  /**
   * 管理员查看举报（后续可加角色校验） [cite: 874-875, 1912]
   */
  @Get('list')
  async getReportList() {
    return this.reportService.findAll();
  }
  @Get('my')
  async getMyReports(@Req() req: any) {
  // 仅查询由当前登录用户发起的举报 [cite: 611, 1425]
    return this.reportService.getMyReports(req.user.userId);
  }
}