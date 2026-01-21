import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy';
import { UsersService } from '../../users/users.service';
import { UserRole } from '../../users/enums/user-role.enum';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let usersService: UsersService;
  let configService: ConfigService;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
    role: UserRole.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUsersService = {
    findById: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('test-secret-key'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    usersService = module.get<UsersService>(UsersService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validate', () => {
    const mockPayload: JwtPayload = {
      sub: '507f1f77bcf86cd799439011',
      email: 'test@example.com',
      role: UserRole.USER,
      iat: 1234567890,
      exp: 1234567890,
    };

    it('should validate and return user information', async () => {
      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await strategy.validate(mockPayload);

      expect(usersService.findById).toHaveBeenCalledWith(mockPayload.sub);
      expect(result).toEqual({
        userId: mockUser._id.toString(),
        email: mockUser.email,
        role: mockUser.role,
      });
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockUsersService.findById.mockResolvedValue(null);

      await expect(strategy.validate(mockPayload)).rejects.toThrow(UnauthorizedException);
      await expect(strategy.validate(mockPayload)).rejects.toThrow('User not found');
    });

    it('should validate admin user', async () => {
      const adminPayload: JwtPayload = {
        ...mockPayload,
        role: UserRole.ADMIN,
      };

      const adminUser = {
        ...mockUser,
        role: UserRole.ADMIN,
      };

      mockUsersService.findById.mockResolvedValue(adminUser);

      const result = await strategy.validate(adminPayload);

      expect(result.role).toBe(UserRole.ADMIN);
    });

    it('should not include password in returned user', async () => {
      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await strategy.validate(mockPayload);

      expect(result).not.toHaveProperty('password');
    });
  });

  describe('constructor', () => {
    it('should configure strategy with JWT secret from config', () => {
      expect(configService.get).toHaveBeenCalledWith('JWT_SECRET');
    });
  });
});
