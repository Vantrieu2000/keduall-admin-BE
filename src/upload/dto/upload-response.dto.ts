import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({
    description: 'Generated filename',
    example: '1234567890-image.jpg',
  })
  filename!: string;

  @ApiProperty({
    description: 'Original filename',
    example: 'image.jpg',
  })
  originalName!: string;

  @ApiProperty({
    description: 'File path relative to uploads directory',
    example: 'uploads/1234567890-image.jpg',
  })
  path!: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 1024000,
  })
  size!: number;

  @ApiProperty({
    description: 'MIME type of the file',
    example: 'image/jpeg',
  })
  mimetype!: string;

  @ApiProperty({
    description: 'URL to access the uploaded file',
    example: '/uploads/1234567890-image.jpg',
  })
  url!: string;
}
