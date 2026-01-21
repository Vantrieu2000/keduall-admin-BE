import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT authentication guard
 * Validates JWT token from request header
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  /**
   * Handles authentication errors
   * @param err - Error object
   * @param user - User object (if authentication succeeded)
   * @param info - Additional information about the error
   * @returns User object or throws UnauthorizedException
   */
  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('Invalid or expired token');
    }
    return user;
  }

  /**
   * Determines if the request can proceed
   * @param context - Execution context
   * @returns Boolean indicating if request can proceed
   */
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}
