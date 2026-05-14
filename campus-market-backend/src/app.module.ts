import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ProductModule } from './product/product.module';
import { FavoriteModule } from './favorite/favorite.module';
import { OrderModule } from './order/order.module';
import { AdminModule } from './admin/admin.module';
import { ChatModule } from './chat/chat.module';
import { UploadController } from './upload/upload.controller';
import { ReportModule } from './report/report.module';

@Module({
  imports: [
    // ✅ 这里只放模块 (Module)
    PrismaModule,
    AuthModule,
    UserModule,
    ProductModule,
    FavoriteModule,
    OrderModule,
    AdminModule,
    ChatModule,
    ReportModule,
  ],
  controllers: [
    // ⭐ 新增 controllers 数组，把控制器放在这里
    UploadController,
  ],
})
export class AppModule {}