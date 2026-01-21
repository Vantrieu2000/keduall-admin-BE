import { PartialType } from '@nestjs/swagger';
import { CreatePartnershipDto } from './create-partnership.dto';

/**
 * DTO for updating a partnership
 * All fields are optional for partial updates
 */
export class UpdatePartnershipDto extends PartialType(CreatePartnershipDto) {}
