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
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { QueryDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller for Announcement operations
 * Handles HTTP requests for Announcement CRUD operations
 */
@ApiTags('announcements')
@ApiBearerAuth('JWT-auth')
@Controller('api/announcements')
@UseGuards(JwtAuthGuard)
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  /**
   * Create a new announcement
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create announcement',
    description: 'Creates a new announcement.',
  })
  @ApiBody({ type: CreateAnnouncementDto })
  @ApiResponse({
    status: 201,
    description: 'Announcement created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  create(@Body() createAnnouncementDto: CreateAnnouncementDto) {
    return this.announcementsService.create(createAnnouncementDto);
  }

  /**
   * Get all announcements with pagination
   */
  @Get()
  @ApiOperation({
    summary: 'List announcements',
    description: 'Retrieves paginated list of announcements.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'sortBy', required: false, type: String, description: 'Field to sort by' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  @ApiQuery({ name: 'filter', required: false, type: String, description: 'JSON filter criteria' })
  @ApiResponse({
    status: 200,
    description: 'Announcements retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  findAll(@Query() query: QueryDto) {
    return this.announcementsService.findAll(query);
  }

  /**
   * Get a single announcement by ID
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get announcement by ID',
    description: 'Retrieves a single announcement by its ID.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Announcement ID' })
  @ApiResponse({
    status: 200,
    description: 'Announcement retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Announcement not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  findOne(@Param('id') id: string) {
    return this.announcementsService.findOne(id);
  }

  /**
   * Update an announcement
   */
  @Patch(':id')
  @ApiOperation({
    summary: 'Update announcement',
    description: 'Updates an announcement.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Announcement ID' })
  @ApiBody({ type: UpdateAnnouncementDto })
  @ApiResponse({
    status: 200,
    description: 'Announcement updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Announcement not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  update(
    @Param('id') id: string,
    @Body() updateAnnouncementDto: UpdateAnnouncementDto,
  ) {
    return this.announcementsService.update(id, updateAnnouncementDto);
  }

  /**
   * Delete an announcement
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Delete announcement',
    description: 'Deletes an announcement.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Announcement ID' })
  @ApiResponse({
    status: 200,
    description: 'Announcement deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Announcement not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  remove(@Param('id') id: string) {
    return this.announcementsService.remove(id);
  }
}
