import { PartialType } from '@nestjs/swagger';
import { CreateAnnouncementDto } from './create-announcement.dto';

/**
 * DTO for updating an announcement
 * All fields are optional for partial updates
 */
export class UpdateAnnouncementDto extends PartialType(CreateAnnouncementDto) {}
