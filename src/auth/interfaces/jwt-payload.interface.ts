import { UserRole } from '../../users/enums/user-role.enum';

/**
 * JWT payload structure
 * Contains user identification and role information
 */
export interface JwtPayload {
  sub: string; // User ID
  email: string;
  role: UserRole;
  iat?: number; // Issued at
  exp?: number; // Expiration time
}
