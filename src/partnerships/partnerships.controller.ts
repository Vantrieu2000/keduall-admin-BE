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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { PartnershipsService } from './partnerships.service';
import { CreatePartnershipDto } from './dto/create-partnership.dto';
import { UpdatePartnershipDto } from './dto/update-partnership.dto';
import { QueryDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller for Partnership operations
 * Handles HTTP requests for Partnership CRUD operations
 */
@ApiTags('partnerships')
@ApiBearerAuth('JWT-auth')
@Controller('api/partnerships')
@UseGuards(JwtAuthGuard)
export class PartnershipsController {
  constructor(private readonly partnershipsService: PartnershipsService) {}

  /**
   * Create a new partnership
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create partnership',
    description: 'Creates a new partnership.',
  })
  @ApiBody({ type: CreatePartnershipDto })
  @ApiResponse({ status: 201, description: 'Partnership created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createPartnershipDto: CreatePartnershipDto) {
    return this.partnershipsService.create(createPartnershipDto);
  }

  /**
   * Get all partnerships with pagination
   */
  @Get()
  @ApiOperation({
    summary: 'List partnerships',
    description: 'Retrieves paginated list of partnerships.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'sortBy', required: false, type: String, description: 'Field to sort by' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Text search' })
  @ApiResponse({ status: 200, description: 'Partnerships retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(@Query() query: QueryDto) {
    return this.partnershipsService.findAll(query);
  }

  /**
   * Get a single partnership by ID
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get partnership by ID',
    description: 'Retrieves a single partnership by its ID.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Partnership ID' })
  @ApiResponse({ status: 200, description: 'Partnership retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  findOne(@Param('id') id: string) {
    return this.partnershipsService.findOne(id);
  }

  /**
   * Update a partnership
   */
  @Patch(':id')
  @ApiOperation({
    summary: 'Update partnership',
    description: 'Updates a partnership.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Partnership ID' })
  @ApiBody({ type: UpdatePartnershipDto })
  @ApiResponse({ status: 200, description: 'Partnership updated successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  update(
    @Param('id') id: string,
    @Body() updatePartnershipDto: UpdatePartnershipDto,
  ) {
    return this.partnershipsService.update(id, updatePartnershipDto);
  }

  /**
   * Delete a partnership
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Delete partnership',
    description: 'Deletes a partnership.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Partnership ID' })
  @ApiResponse({ status: 200, description: 'Partnership deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  remove(@Param('id') id: string) {
    return this.partnershipsService.remove(id);
  }
}
