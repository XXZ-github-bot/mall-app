import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express'; // ⭐ 引入 Express 平台
import { join } from 'path'; // ⭐ 引入 path 模块

async function bootstrap() {
  // ⭐ 1. 在 create 后面加上 <NestExpressApplication>，声明使用 Express 引擎
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // ⭐ 2. 强烈建议开启跨域，否则之后前端 APP/网页 无法访问你的接口
  app.enableCors();

  app.useGlobalPipes(new ValidationPipe());

  // ⭐ 3. 配置静态资源目录：把项目根目录下的 uploads 文件夹暴露出去
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads',
  });

  // 你使用的是 3001 端口
  await app.listen(3001);

  console.log('Server running at http://localhost:3001');
}
bootstrap();