import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from './enums/user-role.enum';

// Mock bcrypt module
jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;
  let model: Model<UserDocument>;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    password: 'hashedPassword123',
    name: 'Test User',
    role: UserRole.USER,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockUserModel = {
    new: jest.fn(),
    constructor: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    exec: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    model = module.get<Model<UserDocument>>(getModelToken(User.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      role: UserRole.USER,
    };

    it('should create a user with hashed password', async () => {
      const hashedPassword = 'hashedPassword123';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);

      const saveMock = jest.fn().mockResolvedValue({
        ...mockUser,
        password: hashedPassword,
      });

      mockUserModel.new = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));

      // Mock the constructor to return an object with save method
      (model as any) = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));
      service['userModel'] = model as any;

      const result = await service.create(createUserDto);

      expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.password, 10);
      expect(result).toEqual({
        id: mockUser._id,
        email: mockUser.email,
        name: mockUser.name,
        role: mockUser.role,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
      expect(result).not.toHaveProperty('password');
    });

    it('should throw ConflictException if email already exists', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');

      const saveMock = jest.fn().mockRejectedValue({ code: 11000 });

      (model as any) = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));
      service['userModel'] = model as any;

      await expect(service.create(createUserDto)).rejects.toThrow(ConflictException);
      await expect(service.create(createUserDto)).rejects.toThrow('Email already exists');
    });

    it('should throw InternalServerErrorException on other errors', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');

      const saveMock = jest.fn().mockRejectedValue(new Error('Database error'));

      (model as any) = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));
      service['userModel'] = model as any;

      await expect(service.create(createUserDto)).rejects.toThrow(InternalServerErrorException);
      await expect(service.create(createUserDto)).rejects.toThrow('Failed to create user');
    });
  });

  describe('findByEmail', () => {
    it('should find a user by email', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      mockUserModel.findOne.mockReturnValue({ exec: execMock });

      const result = await service.findByEmail('test@example.com');

      expect(mockUserModel.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      mockUserModel.findOne.mockReturnValue({ exec: execMock });

      const result = await service.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });

    it('should handle email case insensitively', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      mockUserModel.findOne.mockReturnValue({ exec: execMock });

      await service.findByEmail('TEST@EXAMPLE.COM');

      expect(mockUserModel.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const execMock = jest.fn().mockRejectedValue(new Error('Database error'));
      mockUserModel.findOne.mockReturnValue({ exec: execMock });

      await expect(service.findByEmail('test@example.com')).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('findById', () => {
    it('should find a user by ID', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      mockUserModel.findById.mockReturnValue({ exec: execMock });

      const result = await service.findById('507f1f77bcf86cd799439011');

      expect(mockUserModel.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      mockUserModel.findById.mockReturnValue({ exec: execMock });

      const result = await service.findById('507f1f77bcf86cd799439011');

      expect(result).toBeNull();
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const execMock = jest.fn().mockRejectedValue(new Error('Database error'));
      mockUserModel.findById.mockReturnValue({ exec: execMock });

      await expect(service.findById('507f1f77bcf86cd799439011')).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('update', () => {
    const updateUserDto: UpdateUserDto = {
      name: 'Updated Name',
      email: 'updated@example.com',
    };

    it('should update a user without password', async () => {
      const updatedUser = { ...mockUser, ...updateUserDto };
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      mockUserModel.findByIdAndUpdate.mockReturnValue({ exec: execMock });

      const result = await service.update('507f1f77bcf86cd799439011', updateUserDto);

      expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
        updateUserDto,
        { new: true },
      );
      expect(result.name).toBe(updateUserDto.name);
      expect(result.email).toBe(updateUserDto.email);
      expect(result).not.toHaveProperty('password');
    });

    it('should update a user with hashed password', async () => {
      const updateWithPassword: UpdateUserDto = {
        ...updateUserDto,
        password: 'newPassword123',
      };
      const hashedPassword = 'newHashedPassword';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);

      const updatedUser = { ...mockUser, password: hashedPassword };
      const execMock = jest.fn().mockResolvedValue(updatedUser);
      mockUserModel.findByIdAndUpdate.mockReturnValue({ exec: execMock });

      await service.update('507f1f77bcf86cd799439011', updateWithPassword);

      expect(bcrypt.hash).toHaveBeenCalledWith('newPassword123', 10);
      expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
        expect.objectContaining({ password: hashedPassword }),
        { new: true },
      );
    });

    it('should throw NotFoundException if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      mockUserModel.findByIdAndUpdate.mockReturnValue({ exec: execMock });

      await expect(service.update('507f1f77bcf86cd799439011', updateUserDto)).rejects.toThrow(NotFoundException);
      await expect(service.update('507f1f77bcf86cd799439011', updateUserDto)).rejects.toThrow('User with ID 507f1f77bcf86cd799439011 not found');
    });

    it('should throw ConflictException if email already exists', async () => {
      const execMock = jest.fn().mockRejectedValue({ code: 11000 });
      mockUserModel.findByIdAndUpdate.mockReturnValue({ exec: execMock });

      await expect(service.update('507f1f77bcf86cd799439011', updateUserDto)).rejects.toThrow(ConflictException);
      await expect(service.update('507f1f77bcf86cd799439011', updateUserDto)).rejects.toThrow('Email already exists');
    });

    it('should throw InternalServerErrorException on other errors', async () => {
      const execMock = jest.fn().mockRejectedValue(new Error('Database error'));
      mockUserModel.findByIdAndUpdate.mockReturnValue({ exec: execMock });

      await expect(service.update('507f1f77bcf86cd799439011', updateUserDto)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('delete', () => {
    it('should delete a user', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      mockUserModel.findByIdAndDelete.mockReturnValue({ exec: execMock });

      await service.delete('507f1f77bcf86cd799439011');

      expect(mockUserModel.findByIdAndDelete).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    });

    it('should throw NotFoundException if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      mockUserModel.findByIdAndDelete.mockReturnValue({ exec: execMock });

      await expect(service.delete('507f1f77bcf86cd799439011')).rejects.toThrow(NotFoundException);
      await expect(service.delete('507f1f77bcf86cd799439011')).rejects.toThrow('User with ID 507f1f77bcf86cd799439011 not found');
    });

    it('should throw InternalServerErrorException on database error', async () => {
      const execMock = jest.fn().mockRejectedValue(new Error('Database error'));
      mockUserModel.findByIdAndDelete.mockReturnValue({ exec: execMock });

      await expect(service.delete('507f1f77bcf86cd799439011')).rejects.toThrow(InternalServerErrorException);
    });
  });
});
