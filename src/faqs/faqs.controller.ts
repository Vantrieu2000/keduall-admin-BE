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
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { FaqsService } from './faqs.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { QueryDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';

/**
 * Controller for FAQ operations
 * Handles HTTP requests for FAQ CRUD operations
 */
@ApiTags('faqs')
@ApiBearerAuth('JWT-auth')
@Controller('api/faqs')
@UseGuards(JwtAuthGuard)
export class FaqsController {
  constructor(private readonly faqsService: FaqsService) {}

  /**
   * Create a new FAQ entry
   * Accessible by authenticated users
   */
  @Post()
  @ApiOperation({
    summary: 'Create FAQ entry',
    description: 'Creates a new FAQ entry. Accessible by authenticated users.',
  })
  @ApiBody({ type: CreateFaqDto })
  @ApiResponse({
    status: 201,
    description: 'FAQ entry created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  create(@Body() createFaqDto: CreateFaqDto, @Request() req: any) {
    return this.faqsService.create(createFaqDto, req.user.userId);
  }

  /**
   * Get all FAQ entries with pagination
   * Accessible by authenticated users
   */
  @Get()
  @ApiOperation({
    summary: 'List FAQ entries',
    description: 'Retrieves paginated list of FAQ entries with optional filtering and sorting.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'sortBy', required: false, type: String, description: 'Field to sort by' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  @ApiQuery({ name: 'filter', required: false, type: String, description: 'JSON filter criteria' })
  @ApiResponse({
    status: 200,
    description: 'FAQ entries retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  findAll(@Query() query: QueryDto) {
    return this.faqsService.findAll(query);
  }

  /**
   * Search FAQ entries
   * Accessible by authenticated users
   */
  @Get('search')
  @ApiOperation({
    summary: 'Search FAQ entries',
    description: 'Searches FAQ entries by query string in question and answer fields.',
  })
  @ApiQuery({ name: 'search', required: true, type: String, description: 'Search query' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  search(@Query('search') searchQuery: string, @Query() query: QueryDto) {
    return this.faqsService.search(searchQuery, query);
  }

  /**
   * Get a single FAQ entry by ID
   * Accessible by authenticated users
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get FAQ entry by ID',
    description: 'Retrieves a single FAQ entry by its ID.',
  })
  @ApiParam({ name: 'id', type: String, description: 'FAQ entry ID' })
  @ApiResponse({
    status: 200,
    description: 'FAQ entry retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'FAQ entry not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  findOne(@Param('id') id: string) {
    return this.faqsService.findOne(id);
  }

  /**
   * Update a FAQ entry
   * Admin only
   */
  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update FAQ entry',
    description: 'Updates a FAQ entry. Admin only.',
  })
  @ApiParam({ name: 'id', type: String, description: 'FAQ entry ID' })
  @ApiBody({ type: UpdateFaqDto })
  @ApiResponse({
    status: 200,
    description: 'FAQ entry updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'FAQ entry not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  update(@Param('id') id: string, @Body() updateFaqDto: UpdateFaqDto) {
    return this.faqsService.update(id, updateFaqDto);
  }

  /**
   * Delete a FAQ entry
   * Admin only
   */
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Delete FAQ entry',
    description: 'Deletes a FAQ entry. Admin only.',
  })
  @ApiParam({ name: 'id', type: String, description: 'FAQ entry ID' })
  @ApiResponse({
    status: 200,
    description: 'FAQ entry deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'FAQ entry not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  remove(@Param('id') id: string) {
    return this.faqsService.delete(id);
  }
}
