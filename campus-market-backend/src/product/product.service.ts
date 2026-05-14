import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  // 1. 创建商品
  async create(data: { 
    title: string, 
    description: string, 
    price: number, 
    image: string, 
    category: string, 
    sellerId: number 
  }) {
    return this.prisma.product.create({
      data: {
        title: data.title,
        description: data.description,
        price: Number(data.price), // 确保是数字
        image: data.image,
        category: data.category,
        seller: {
          connect: { id: data.sellerId }
        }
      },
    });
  }

  // 2. 核心：带搜索、筛选、排序和分页的商品列表
  async findAll(query: {
    keyword?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    orderBy?: 'createdAt' | 'price_asc' | 'price_desc' | 'viewCount';
    page?: number;  
    limit?: number; 
  }) {
    console.log('--- 后端收到查询请求 ---', query);

    // A. 处理分页参数
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const { keyword, category, minPrice, maxPrice, orderBy } = query;

    // B. 构建动态过滤条件
    const where: any = {
      status: 'APPROVED', // 只展示审核通过且未下架的商品
    };

    // 关键词模糊搜索
    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }

    // 分类筛选 (对应前端顶部的 ScrollView 分类)
    if (category && category !== '全部') {
      where.category = category;
    }

    // 价格区间筛选
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    // C. 构建排序逻辑
    let sortCondition: any = { createdAt: 'desc' }; 
    if (orderBy === 'price_asc') sortCondition = { price: 'asc' };
    if (orderBy === 'price_desc') sortCondition = { price: 'desc' };
    if (orderBy === 'viewCount') sortCondition = { viewCount: 'desc' };

    // D. 执行单个事务查询 (获取数据 + 获取总数)
    const [products, totalCount] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: sortCondition,
        skip,
        take: limit,
        include: {
          seller: {
            select: { id: true, username: true, avatar: true, nickname: true },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    // E. 返回标准的分页格式
    return {
      data: products,
      total: totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit),
    };
  }

  // 3. 获取详情 (自动增加浏览量)
  async findOne(id: number) {
    return this.prisma.product.update({
      where: { id },
      data: {
        viewCount: { increment: 1 }, // 浏览量自增
      },
      include: {
        seller: {
          select: { id: true, username: true, avatar: true, nickname: true, school: true },
        },
      },
    });
  }

  // 4. 删除商品
  async remove(id: number) {
    return this.prisma.product.delete({
      where: { id },
    });
  }
  // ================= 追加功能 =================

  // 5. 获取我发布的所有商品 (不限制状态)
  async findMyPosts(userId: number) {
    return this.prisma.product.findMany({
      where: { sellerId: userId },
      orderBy: { createdAt: 'desc' },
      // 可以顺便统计一下每个商品被收藏的次数
      include: {
        _count: {
          select: { favorites: true } // 前提是你 Prisma schema 里关联了 favorites
        }
      }
    });
  }

  // 6. 卖家手动修改商品状态 (上下架)
  async updateStatus(id: number, userId: number, status: 'APPROVED' | 'OFFLINE') {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new Error('商品不存在');
    if (product.sellerId !== userId) throw new Error('无权操作他人的商品');

    return this.prisma.product.update({
      where: { id },
      data: { status },
    });
  }
}