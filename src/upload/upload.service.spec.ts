import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { UploadService } from './upload.service';
import * as fs from 'fs/promises';

jest.mock('fs/promises');

describe('UploadService', () => {
  let service: UploadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UploadService],
    }).compile();

    service = module.get<UploadService>(UploadService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateFile', () => {
    it('should throw BadRequestException when no file is provided', () => {
      expect(() => service.validateFile(null as any)).toThrow(BadRequestException);
      expect(() => service.validateFile(null as any)).toThrow('No file provided');
    });

    it('should throw BadRequestException for invalid mime type', () => {
      const file = {
        mimetype: 'application/pdf',
        size: 1024,
      } as Express.Multer.File;

      expect(() => service.validateFile(file)).toThrow(BadRequestException);
      expect(() => service.validateFile(file)).toThrow('Invalid file format');
    });

    it('should throw BadRequestException when file size exceeds limit', () => {
      const file = {
        mimetype: 'image/jpeg',
        size: 6 * 1024 * 1024, // 6MB
      } as Express.Multer.File;

      expect(() => service.validateFile(file)).toThrow(BadRequestException);
      expect(() => service.validateFile(file)).toThrow('File size exceeds maximum limit');
    });

    it('should return true for valid JPEG file', () => {
      const file = {
        mimetype: 'image/jpeg',
        size: 1024 * 1024, // 1MB
      } as Express.Multer.File;

      expect(service.validateFile(file)).toBe(true);
    });

    it('should return true for valid PNG file', () => {
      const file = {
        mimetype: 'image/png',
        size: 2 * 1024 * 1024, // 2MB
      } as Express.Multer.File;

      expect(service.validateFile(file)).toBe(true);
    });

    it('should return true for valid GIF file', () => {
      const file = {
        mimetype: 'image/gif',
        size: 3 * 1024 * 1024, // 3MB
      } as Express.Multer.File;

      expect(service.validateFile(file)).toBe(true);
    });

    it('should accept file at exactly 5MB limit', () => {
      const file = {
        mimetype: 'image/jpeg',
        size: 5 * 1024 * 1024, // Exactly 5MB
      } as Express.Multer.File;

      expect(service.validateFile(file)).toBe(true);
    });

    it('should reject file just over 5MB limit', () => {
      const file = {
        mimetype: 'image/jpeg',
        size: 5 * 1024 * 1024 + 1, // 5MB + 1 byte
      } as Express.Multer.File;

      expect(() => service.validateFile(file)).toThrow(BadRequestException);
    });
  });

  describe('uploadFile', () => {
    it('should return upload response for valid file', () => {
      const file = {
        filename: '1234567890-test.jpg',
        originalname: 'test.jpg',
        path: '/uploads/1234567890-test.jpg',
        size: 1024,
        mimetype: 'image/jpeg',
      } as Express.Multer.File;

      const result = service.uploadFile(file);

      expect(result).toEqual({
        filename: '1234567890-test.jpg',
        originalName: 'test.jpg',
        path: '/uploads/1234567890-test.jpg',
        size: 1024,
        mimetype: 'image/jpeg',
        url: '/uploads/1234567890-test.jpg',
      });
    });

    it('should throw BadRequestException for invalid file', () => {
      const file = {
        filename: 'test.pdf',
        originalname: 'test.pdf',
        path: '/uploads/test.pdf',
        size: 1024,
        mimetype: 'application/pdf',
      } as Express.Multer.File;

      expect(() => service.uploadFile(file)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException for oversized file', () => {
      const file = {
        filename: 'large.jpg',
        originalname: 'large.jpg',
        path: '/uploads/large.jpg',
        size: 10 * 1024 * 1024, // 10MB
        mimetype: 'image/jpeg',
      } as Express.Multer.File;

      expect(() => service.uploadFile(file)).toThrow(BadRequestException);
    });
  });

  describe('uploadFiles', () => {
    it('should throw BadRequestException when no files provided', () => {
      expect(() => service.uploadFiles([])).toThrow(BadRequestException);
      expect(() => service.uploadFiles([])).toThrow('No files provided');
    });

    it('should throw BadRequestException when files array is null', () => {
      expect(() => service.uploadFiles(null as any)).toThrow(BadRequestException);
    });

    it('should return array of upload responses for valid files', () => {
      const files = [
        {
          filename: '1234567890-test1.jpg',
          originalname: 'test1.jpg',
          path: '/uploads/1234567890-test1.jpg',
          size: 1024,
          mimetype: 'image/jpeg',
        },
        {
          filename: '1234567891-test2.png',
          originalname: 'test2.png',
          path: '/uploads/1234567891-test2.png',
          size: 2048,
          mimetype: 'image/png',
        },
      ] as Express.Multer.File[];

      const result = service.uploadFiles(files);

      expect(result).toHaveLength(2);
      expect(result[0].filename).toBe('1234567890-test1.jpg');
      expect(result[1].filename).toBe('1234567891-test2.png');
    });

    it('should throw error if any file is invalid', () => {
      const files = [
        {
          filename: 'test1.jpg',
          originalname: 'test1.jpg',
          path: '/uploads/test1.jpg',
          size: 1024,
          mimetype: 'image/jpeg',
        },
        {
          filename: 'test2.pdf',
          originalname: 'test2.pdf',
          path: '/uploads/test2.pdf',
          size: 1024,
          mimetype: 'application/pdf',
        },
      ] as Express.Multer.File[];

      expect(() => service.uploadFiles(files)).toThrow(BadRequestException);
    });
  });

  describe('deleteFile', () => {
    it('should delete file successfully', async () => {
      const mockUnlink = jest.spyOn(fs, 'unlink').mockResolvedValue(undefined);
      const filePath = 'uploads/test.jpg';

      await service.deleteFile(filePath);

      expect(mockUnlink).toHaveBeenCalled();
    });

    it('should throw InternalServerErrorException when deletion fails', async () => {
      const mockUnlink = jest.spyOn(fs, 'unlink').mockRejectedValue(new Error('File not found'));
      const filePath = 'uploads/test.jpg';

      await expect(service.deleteFile(filePath)).rejects.toThrow(InternalServerErrorException);
      await expect(service.deleteFile(filePath)).rejects.toThrow('Failed to delete file');
    });
  });
});
