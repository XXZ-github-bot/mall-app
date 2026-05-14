import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ForbiddenException, 
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { ProductService } from './product.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  // 1. 发布商品
  @UseGuards(AuthGuard('jwt'))
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async create(
    @Body() body: any,
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      return { message: '请上传商品图片' };
    }

    const imagePath = `/uploads/${file.filename}`;

    return this.productService.create({
      ...body,
      price: parseFloat(body.price),
      image: imagePath,
      sellerId: req.user.userId,
    });
  }

  // ⭐ 核心修复点：获取“我发布的商品”路由必须放在 @Get(':id') 之前
  // 否则当请求 /product/my-posts 时，'my-posts' 会被当做 :id 处理
  @UseGuards(AuthGuard('jwt'))
  @Get('my-posts')
  async findMyPosts(@Req() req: any) {
    return this.productService.findMyPosts(req.user.userId);
  }

  // 2. 增强后的列表查询
  @Get()
  async findAll(
    @Query('keyword') keyword?: string,
    @Query('category') category?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('orderBy') orderBy?: 'createdAt' | 'price_asc' | 'price_desc' | 'viewCount',
    @Query('page') page?: string,   
    @Query('limit') limit?: string,
  ) {
    return this.productService.findAll({
      keyword,
      category,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      orderBy,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });
  }

  // 3. 商品详情 (移到 my-posts 之后)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const numericId = Number(id);
    // 鲁棒性检查：如果转换后不是数字，直接返回报错，防止进入 Service 导致数据库崩溃
    if (isNaN(numericId)) {
      throw new ForbiddenException('无效的商品ID格式');
    }
    return this.productService.findOne(numericId);
  }

  // 4. 删除商品
  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.productService.remove(Number(id));
  }

  // 5. 手动上下架商品
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/status')
  async updateStatus(@Param('id') id: string, @Req() req: any, @Body('status') status: 'APPROVED' | 'OFFLINE') {
    return this.productService.updateStatus(Number(id), req.user.userId, status);
  }
}