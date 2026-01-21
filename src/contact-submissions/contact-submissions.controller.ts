import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ContactSubmissionsService } from './contact-submissions.service';
import { CreateContactSubmissionDto } from './dto/create-contact-submission.dto';
import { UpdateContactSubmissionDto } from './dto/update-contact-submission.dto';
import { QueryDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { ContactSubmission } from './schemas/contact-submission.schema';

/**
 * ContactSubmissions Controller
 * Handles HTTP requests for contact submission management
 */
@ApiTags('Contact Submissions')
@ApiBearerAuth()
@Controller('api/contact-submissions')
@UseGuards(JwtAuthGuard)
export class ContactSubmissionsController {
  constructor(
    private readonly contactSubmissionsService: ContactSubmissionsService,
  ) {}

  /**
   * Create a new contact submission
   * @param createContactSubmissionDto - Contact submission creation data
   * @returns Created contact submission
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new contact submission' })
  @ApiResponse({
    status: 201,
    description: 'Contact submission created successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(
    @Body() createContactSubmissionDto: CreateContactSubmissionDto,
  ): Promise<ContactSubmission> {
    return this.contactSubmissionsService.create(createContactSubmissionDto);
  }

  /**
   * Get all contact submissions with pagination
   * @param query - Pagination and filter parameters
   * @returns Paginated list of contact submissions
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all contact submissions with pagination' })
  @ApiResponse({
    status: 200,
    description: 'Contact submissions retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(@Query() query: QueryDto): Promise<PaginatedResponse<ContactSubmission>> {
    return this.contactSubmissionsService.findAll(query);
  }

  /**
   * Get a single contact submission by ID
   * @param id - Contact submission ID
   * @returns Contact submission
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a contact submission by ID' })
  @ApiResponse({
    status: 200,
    description: 'Contact submission retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Contact submission not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findOne(@Param('id') id: string): Promise<ContactSubmission> {
    return this.contactSubmissionsService.findOne(id);
  }

  /**
   * Update a contact submission
   * @param id - Contact submission ID
   * @param updateContactSubmissionDto - Contact submission update data
   * @returns Updated contact submission
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a contact submission' })
  @ApiResponse({
    status: 200,
    description: 'Contact submission updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'Contact submission not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  update(
    @Param('id') id: string,
    @Body() updateContactSubmissionDto: UpdateContactSubmissionDto,
  ): Promise<ContactSubmission> {
    return this.contactSubmissionsService.update(id, updateContactSubmissionDto);
  }

  /**
   * Delete a contact submission
   * @param id - Contact submission ID
   * @returns Success message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a contact submission' })
  @ApiResponse({
    status: 200,
    description: 'Contact submission deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Contact submission not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  remove(@Param('id') id: string): Promise<{ message: string; id: string }> {
    return this.contactSubmissionsService.remove(id);
  }
}
