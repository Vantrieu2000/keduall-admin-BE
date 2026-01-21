import { ApiProperty } from '@nestjs/swagger';

/**
 * Standardized error response DTO
 * Used across all exception filters for consistent error formatting
 */
export class ErrorResponseDto {
  @ApiProperty({
    description: 'HTTP status code',
    example: 400,
  })
  statusCode!: number;

  @ApiProperty({
    description: 'Error message or array of validation error messages',
    oneOf: [
      { type: 'string' },
      { type: 'array', items: { type: 'string' } },
    ],
    example: 'Validation failed',
  })
  message!: string | string[];

  @ApiProperty({
    description: 'Error type or name',
    example: 'Bad Request',
  })
  error!: string;

  @ApiProperty({
    description: 'Timestamp when the error occurred',
    example: '2024-01-15T10:30:00.000Z',
  })
  timestamp!: string;

  @ApiProperty({
    description: 'Request path that caused the error',
    example: '/api/faqs',
  })
  path!: string;
}
