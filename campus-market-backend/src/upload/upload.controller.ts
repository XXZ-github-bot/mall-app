import {
    Controller,
    Post,
    UseInterceptors,
    UploadedFile,
    BadRequestException,
  } from '@nestjs/common';
  import { FileInterceptor } from '@nestjs/platform-express';
  import { diskStorage } from 'multer';
  import { extname } from 'path';
  
  @Controller('upload')
  export class UploadController {
    @Post()
    // ⭐ 使用 FileInterceptor 拦截前端传来的名为 'file' 的图片
    @UseInterceptors(
      FileInterceptor('file', {
        // ⭐ 配置把图片存到哪里
        storage: diskStorage({
          destination: './uploads', // 存在项目根目录的 uploads 文件夹下
          filename: (req, file, callback) => {
            // 为了防止重名，给图片重新随机命名 (时间戳 + 随机数)
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            const ext = extname(file.originalname); // 获取后缀名比如 .jpg
            const filename = `${uniqueSuffix}${ext}`;
            callback(null, filename);
          },
        }),
        // ⭐ 限制只能传图片，大小不超过 5MB
        fileFilter: (req, file, callback) => {
          if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
            return callback(new BadRequestException('只能上传图片格式!'), false);
          }
          callback(null, true);
        },
        limits: {
          fileSize: 1024 * 1024 * 5, // 5MB
        },
      }),
    )
    uploadFile(@UploadedFile() file: Express.Multer.File) {
      if (!file) {
        throw new BadRequestException('请选择一张图片上传');
      }
      // ⭐ 上传成功后，拼接出图片的访问网址并返回给前端
      const fileUrl = `http://localhost:3001/uploads/${file.filename}`;
      return {
        message: '上传成功',
        url: fileUrl,
      };
    }
  }