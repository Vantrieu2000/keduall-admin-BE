import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { UploadResponseDto } from './dto/upload-response.dto';

@Injectable()
export class UploadService {
  // Allowed mime types: image/jpeg, image/png, image/gif
  private readonly allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
  ];

  // Maximum file size: 5MB
  private readonly maxSizeInBytes = 5 * 1024 * 1024;

  /**
   * Validates file type and size
   */
  validateFile(file: Express.Multer.File): boolean {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Check mime type
    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file format. Allowed formats: ${this.allowedMimeTypes.join(', ')}`,
      );
    }

    // Check file size
    if (file.size > this.maxSizeInBytes) {
      throw new BadRequestException(
        `File size exceeds maximum limit of ${this.maxSizeInBytes / (1024 * 1024)}MB`,
      );
    }

    return true;
  }

  /**
   * Uploads a single file to local storage
   */
  uploadFile(file: Express.Multer.File): UploadResponseDto {
    this.validateFile(file);

    return {
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size,
      mimetype: file.mimetype,
      url: `/uploads/${file.filename}`,
    };
  }

  /**
   * Uploads multiple files to local storage
   */
  uploadFiles(files: Express.Multer.File[]): UploadResponseDto[] {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return files.map((file) => this.uploadFile(file));
  }

  /**
   * Deletes a file from local storage
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      const fullPath = join(__dirname, '..', '..', filePath);
      await unlink(fullPath);
    } catch (error: any) {
      throw new InternalServerErrorException(
        `Failed to delete file: ${error.message}`,
      );
    }
  }
}
