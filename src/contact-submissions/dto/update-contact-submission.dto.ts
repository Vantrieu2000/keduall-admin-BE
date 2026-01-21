import { PartialType } from '@nestjs/swagger';
import { CreateContactSubmissionDto } from './create-contact-submission.dto';

/**
 * DTO for updating a contact submission
 * All fields from CreateContactSubmissionDto are optional
 */
export class UpdateContactSubmissionDto extends PartialType(
  CreateContactSubmissionDto,
) {}
