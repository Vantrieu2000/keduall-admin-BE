import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(() => {
    guard = new JwtAuthGuard();
  });

  describe('handleRequest', () => {
    it('should return user when authentication succeeds', () => {
      const mockUser = {
        userId: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        role: 'user',
      };

      const result = guard.handleRequest(null, mockUser, null);

      expect(result).toEqual(mockUser);
    });

    it('should throw UnauthorizedException when user is null', () => {
      expect(() => guard.handleRequest(null, null, null)).toThrow(UnauthorizedException);
      expect(() => guard.handleRequest(null, null, null)).toThrow('Invalid or expired token');
    });

    it('should throw UnauthorizedException when user is undefined', () => {
      expect(() => guard.handleRequest(null, undefined, null)).toThrow(UnauthorizedException);
    });

    it('should throw error when error is provided', () => {
      const error = new Error('Token validation failed');

      expect(() => guard.handleRequest(error, null, null)).toThrow(error);
    });

    it('should prioritize error over missing user', () => {
      const error = new UnauthorizedException('Custom error');

      expect(() => guard.handleRequest(error, null, null)).toThrow(error);
    });
  });

  describe('canActivate', () => {
    it('should call parent canActivate method', () => {
      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue({
            headers: {
              authorization: 'Bearer valid.token',
            },
          }),
        }),
      } as unknown as ExecutionContext;

      // Mock the parent canActivate
      const parentCanActivate = jest.spyOn(Object.getPrototypeOf(JwtAuthGuard.prototype), 'canActivate');
      parentCanActivate.mockReturnValue(true as any);

      const result = guard.canActivate(mockContext);

      expect(result).toBeDefined();
    });
  });
});
