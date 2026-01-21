import { ApiProperty } from '@nestjs/swagger';
import { UserResponse } from '../../users/dto/user-response.dto';

/**
 * DTO for authentication response
 * Contains JWT access token and user information
 */
export class AuthResponse {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken!: string;

  @ApiProperty({
    description: 'User information',
    type: UserResponse,
  })
  user!: UserResponse;
}
