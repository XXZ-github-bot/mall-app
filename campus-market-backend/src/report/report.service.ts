// src/report/report.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportService {
  constructor(private prisma: PrismaService) {}

  /**
   * 创建举报记录 [cite: 1118-1119, 1425]
   */
  async createReport(userId: number, data: any) {
    return this.prisma.report.create({
      data: {
        reporterId: userId,
        targetType: data.targetType,
        targetId: data.targetId,
        reason: data.reason,
        description: data.description,
      },
    });
  }

  /**
   * 管理员获取所有举报列表（PRD管理端需求）[cite: 1915]
   */
  async findAll() {
    return this.prisma.report.findMany({
      include: {
        reporter: { select: { id: true, nickname: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  async getMyReports(userId: number) {
    return this.prisma.report.findMany({
      where: { reporterId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}