import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { ContactSubmissionsService } from './contact-submissions.service';
import { ContactSubmission } from './schemas/contact-submission.schema';
import { CreateContactSubmissionDto } from './dto/create-contact-submission.dto';
import { UpdateContactSubmissionDto } from './dto/update-contact-submission.dto';

describe('ContactSubmissionsService', () => {
  let service: ContactSubmissionsService;
  let model: Model<ContactSubmission>;

  const mockContactSubmission = {
    _id: '507f1f77bcf86cd799439011',
    name: 'John Doe',
    email: 'john.doe@example.com',
    subject: 'Test Subject',
    message: 'This is a test message',
    status: 'new',
    createdAt: new Date(),
    updatedAt: new Date(),
    toObject: jest.fn().mockReturnThis(),
  };

  const mockContactSubmissionModel = {
    new: jest.fn().mockResolvedValue(mockContactSubmission),
    constructor: jest.fn().mockResolvedValue(mockContactSubmission),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    exec: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactSubmissionsService,
        {
          provide: getModelToken(ContactSubmission.name),
          useValue: mockContactSubmissionModel,
        },
      ],
    }).compile();

    service = module.get<ContactSubmissionsService>(ContactSubmissionsService);
    model = module.get<Model<ContactSubmission>>(
      getModelToken(ContactSubmission.name),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should have a create method defined', () => {
      expect(service.create).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('should have a findAll method defined', () => {
      expect(service.findAll).toBeDefined();
    });
  });

  describe('findOne', () => {
    it('should return a contact submission by ID', async () => {
      const id = '507f1f77bcf86cd799439011';
      const execMock = jest.fn().mockResolvedValue({
        ...mockContactSubmission,
        toObject: jest.fn().mockReturnValue(mockContactSubmission),
      });

      mockContactSubmissionModel.findById.mockReturnValue({
        exec: execMock,
      });

      const result = await service.findOne(id);

      expect(mockContactSubmissionModel.findById).toHaveBeenCalledWith(id);
      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when contact submission not found', async () => {
      const id = 'nonexistent';
      const execMock = jest.fn().mockResolvedValue(null);

      mockContactSubmissionModel.findById.mockReturnValue({
        exec: execMock,
      });

      await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(id)).rejects.toThrow(
        `Contact submission with ID ${id} not found`,
      );
    });
  });

  describe('update', () => {
    it('should update a contact submission', async () => {
      const id = '507f1f77bcf86cd799439011';
      const updateDto: UpdateContactSubmissionDto = {
        status: 'in-progress',
      };

      const execMock = jest.fn().mockResolvedValue({
        ...mockContactSubmission,
        ...updateDto,
        toObject: jest.fn().mockReturnValue({
          ...mockContactSubmission,
          ...updateDto,
        }),
      });

      mockContactSubmissionModel.findByIdAndUpdate.mockReturnValue({
        exec: execMock,
      });

      const result = await service.update(id, updateDto);

      expect(mockContactSubmissionModel.findByIdAndUpdate).toHaveBeenCalledWith(
        id,
        updateDto,
        { new: true },
      );
      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when updating non-existent submission', async () => {
      const id = 'nonexistent';
      const updateDto: UpdateContactSubmissionDto = {
        status: 'in-progress',
      };

      const execMock = jest.fn().mockResolvedValue(null);

      mockContactSubmissionModel.findByIdAndUpdate.mockReturnValue({
        exec: execMock,
      });

      await expect(service.update(id, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete a contact submission', async () => {
      const id = '507f1f77bcf86cd799439011';

      const execMock = jest.fn().mockResolvedValue({
        ...mockContactSubmission,
        _id: { toString: () => id },
      });

      mockContactSubmissionModel.findByIdAndDelete.mockReturnValue({
        exec: execMock,
      });

      const result = await service.remove(id);

      expect(mockContactSubmissionModel.findByIdAndDelete).toHaveBeenCalledWith(
        id,
      );
      expect(result).toEqual({
        message: 'Contact submission deleted successfully',
        id,
      });
    });

    it('should throw NotFoundException when deleting non-existent submission', async () => {
      const id = 'nonexistent';

      const execMock = jest.fn().mockResolvedValue(null);

      mockContactSubmissionModel.findByIdAndDelete.mockReturnValue({
        exec: execMock,
      });

      await expect(service.remove(id)).rejects.toThrow(NotFoundException);
    });
  });
});
