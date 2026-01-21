import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { UploadResponseDto } from './dto/upload-response.dto';

describe('UploadController', () => {
  let controller: UploadController;
  let service: UploadService;

  const mockUploadService = {
    uploadFile: jest.fn(),
    uploadFiles: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UploadController],
      providers: [
        {
          provide: UploadService,
          useValue: mockUploadService,
        },
      ],
    }).compile();

    controller = module.get<UploadController>(UploadController);
    service = module.get<UploadService>(UploadService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('uploadImage', () => {
    it('should throw BadRequestException when no file is provided', () => {
      expect(() => controller.uploadImage(null as any)).toThrow(BadRequestException);
      expect(() => controller.uploadImage(null as any)).toThrow('No file provided');
    });

    it('should upload single image successfully', () => {
      const file = {
        filename: '1234567890-test.jpg',
        originalname: 'test.jpg',
        path: '/uploads/1234567890-test.jpg',
        size: 1024,
        mimetype: 'image/jpeg',
      } as Express.Multer.File;

      const expectedResponse: UploadResponseDto = {
        filename: '1234567890-test.jpg',
        originalName: 'test.jpg',
        path: '/uploads/1234567890-test.jpg',
        size: 1024,
        mimetype: 'image/jpeg',
        url: '/uploads/1234567890-test.jpg',
      };

      mockUploadService.uploadFile.mockReturnValue(expectedResponse);

      const result = controller.uploadImage(file);

      expect(result).toEqual(expectedResponse);
      expect(mockUploadService.uploadFile).toHaveBeenCalledWith(file);
      expect(mockUploadService.uploadFile).toHaveBeenCalledTimes(1);
    });

    it('should handle JPEG files', () => {
      const file = {
        filename: 'image.jpg',
        originalname: 'image.jpg',
        path: '/uploads/image.jpg',
        size: 2048,
        mimetype: 'image/jpeg',
      } as Express.Multer.File;

      const expectedResponse: UploadResponseDto = {
        filename: 'image.jpg',
        originalName: 'image.jpg',
        path: '/uploads/image.jpg',
        size: 2048,
        mimetype: 'image/jpeg',
        url: '/uploads/image.jpg',
      };

      mockUploadService.uploadFile.mockReturnValue(expectedResponse);

      const result = controller.uploadImage(file);

      expect(result).toEqual(expectedResponse);
    });

    it('should handle PNG files', () => {
      const file = {
        filename: 'image.png',
        originalname: 'image.png',
        path: '/uploads/image.png',
        size: 3072,
        mimetype: 'image/png',
      } as Express.Multer.File;

      const expectedResponse: UploadResponseDto = {
        filename: 'image.png',
        originalName: 'image.png',
        path: '/uploads/image.png',
        size: 3072,
        mimetype: 'image/png',
        url: '/uploads/image.png',
      };

      mockUploadService.uploadFile.mockReturnValue(expectedResponse);

      const result = controller.uploadImage(file);

      expect(result).toEqual(expectedResponse);
    });

    it('should handle GIF files', () => {
      const file = {
        filename: 'image.gif',
        originalname: 'image.gif',
        path: '/uploads/image.gif',
        size: 4096,
        mimetype: 'image/gif',
      } as Express.Multer.File;

      const expectedResponse: UploadResponseDto = {
        filename: 'image.gif',
        originalName: 'image.gif',
        path: '/uploads/image.gif',
        size: 4096,
        mimetype: 'image/gif',
        url: '/uploads/image.gif',
      };

      mockUploadService.uploadFile.mockReturnValue(expectedResponse);

      const result = controller.uploadImage(file);

      expect(result).toEqual(expectedResponse);
    });
  });

  describe('uploadImages', () => {
    it('should throw BadRequestException when no files are provided', () => {
      expect(() => controller.uploadImages([])).toThrow(BadRequestException);
      expect(() => controller.uploadImages([])).toThrow('No files provided');
    });

    it('should throw BadRequestException when files array is null', () => {
      expect(() => controller.uploadImages(null as any)).toThrow(BadRequestException);
    });

    it('should upload multiple images successfully', () => {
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

      const expectedResponse: UploadResponseDto[] = [
        {
          filename: '1234567890-test1.jpg',
          originalName: 'test1.jpg',
          path: '/uploads/1234567890-test1.jpg',
          size: 1024,
          mimetype: 'image/jpeg',
          url: '/uploads/1234567890-test1.jpg',
        },
        {
          filename: '1234567891-test2.png',
          originalName: 'test2.png',
          path: '/uploads/1234567891-test2.png',
          size: 2048,
          mimetype: 'image/png',
          url: '/uploads/1234567891-test2.png',
        },
      ];

      mockUploadService.uploadFiles.mockReturnValue(expectedResponse);

      const result = controller.uploadImages(files);

      expect(result).toEqual(expectedResponse);
      expect(mockUploadService.uploadFiles).toHaveBeenCalledWith(files);
      expect(mockUploadService.uploadFiles).toHaveBeenCalledTimes(1);
    });

    it('should handle single file in array', () => {
      const files = [
        {
          filename: 'single.jpg',
          originalname: 'single.jpg',
          path: '/uploads/single.jpg',
          size: 1024,
          mimetype: 'image/jpeg',
        },
      ] as Express.Multer.File[];

      const expectedResponse: UploadResponseDto[] = [
        {
          filename: 'single.jpg',
          originalName: 'single.jpg',
          path: '/uploads/single.jpg',
          size: 1024,
          mimetype: 'image/jpeg',
          url: '/uploads/single.jpg',
        },
      ];

      mockUploadService.uploadFiles.mockReturnValue(expectedResponse);

      const result = controller.uploadImages(files);

      expect(result).toEqual(expectedResponse);
      expect(result).toHaveLength(1);
    });

    it('should handle multiple files of different types', () => {
      const files = [
        {
          filename: 'image1.jpg',
          originalname: 'image1.jpg',
          path: '/uploads/image1.jpg',
          size: 1024,
          mimetype: 'image/jpeg',
        },
        {
          filename: 'image2.png',
          originalname: 'image2.png',
          path: '/uploads/image2.png',
          size: 2048,
          mimetype: 'image/png',
        },
        {
          filename: 'image3.gif',
          originalname: 'image3.gif',
          path: '/uploads/image3.gif',
          size: 3072,
          mimetype: 'image/gif',
        },
      ] as Express.Multer.File[];

      const expectedResponse: UploadResponseDto[] = files.map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        size: file.size,
        mimetype: file.mimetype,
        url: `/uploads/${file.filename}`,
      }));

      mockUploadService.uploadFiles.mockReturnValue(expectedResponse);

      const result = controller.uploadImages(files);

      expect(result).toEqual(expectedResponse);
      expect(result).toHaveLength(3);
    });
  });
});
