import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: (req, file, cb) => {
          // Store files in 'uploads' directory within source
          const uploadPath = join(__dirname, '..', '..', 'uploads');
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          // File naming strategy: timestamp + original name
          const timestamp = Date.now();
          const ext = extname(file.originalname);
          const nameWithoutExt = file.originalname.replace(ext, '');
          const filename = `${timestamp}-${nameWithoutExt}${ext}`;
          cb(null, filename);
        },
      }),
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadModule {}
