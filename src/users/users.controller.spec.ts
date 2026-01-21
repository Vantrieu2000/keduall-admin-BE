import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from './enums/user-role.enum';
import { UserResponse } from './dto/user-response.dto';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUserResponse: UserResponse = {
    id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    name: 'Test User',
    role: UserRole.USER,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockUserDocument = {
    _id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    name: 'Test User',
    role: UserRole.USER,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  const mockUsersService = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createUserDto: CreateUserDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        role: UserRole.USER,
      };

      mockUsersService.create.mockResolvedValue(mockUserResponse);

      const result = await controller.create(createUserDto);

      expect(service.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(mockUserResponse);
      expect(result).not.toHaveProperty('password');
    });
  });

  describe('findOne', () => {
    it('should return a user by ID', async () => {
      mockUsersService.findById.mockResolvedValue(mockUserDocument);

      const result = await controller.findOne('507f1f77bcf86cd799439011');

      expect(service.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockUserResponse);
      expect(result).not.toHaveProperty('password');
    });

    it('should return null if user not found', async () => {
      mockUsersService.findById.mockResolvedValue(null);

      const result = await controller.findOne('507f1f77bcf86cd799439011');

      expect(service.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updateUserDto: UpdateUserDto = {
        name: 'Updated Name',
        email: 'updated@example.com',
      };

      const updatedUserResponse = {
        ...mockUserResponse,
        ...updateUserDto,
      };

      mockUsersService.update.mockResolvedValue(updatedUserResponse);

      const result = await controller.update('507f1f77bcf86cd799439011', updateUserDto);

      expect(service.update).toHaveBeenCalledWith('507f1f77bcf86cd799439011', updateUserDto);
      expect(result).toEqual(updatedUserResponse);
      expect(result.name).toBe(updateUserDto.name);
      expect(result.email).toBe(updateUserDto.email);
    });

    it('should update user with password', async () => {
      const updateUserDto: UpdateUserDto = {
        password: 'newPassword123',
      };

      mockUsersService.update.mockResolvedValue(mockUserResponse);

      const result = await controller.update('507f1f77bcf86cd799439011', updateUserDto);

      expect(service.update).toHaveBeenCalledWith('507f1f77bcf86cd799439011', updateUserDto);
      expect(result).not.toHaveProperty('password');
    });
  });

  describe('remove', () => {
    it('should delete a user', async () => {
      mockUsersService.delete.mockResolvedValue(undefined);

      await controller.remove('507f1f77bcf86cd799439011');

      expect(service.delete).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    });
  });
});
