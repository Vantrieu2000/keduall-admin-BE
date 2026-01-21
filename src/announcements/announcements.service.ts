import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Announcement, AnnouncementDocument } from './schemas/announcement.schema';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { QueryDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { paginateQuery } from '../common/utils/pagination.helper';

/**
 * Service for managing Announcement operations
 * Handles CRUD operations with pagination and filtering
 */
@Injectable()
export class AnnouncementsService {
  private readonly logger = new Logger(AnnouncementsService.name);

  constructor(
    @InjectModel(Announcement.name)
    private readonly announcementModel: Model<AnnouncementDocument>,
  ) {}

  /**
   * Creates a new announcement
   * @param createAnnouncementDto - Announcement creation data
   * @returns Created announcement
   */
  async create(
    createAnnouncementDto: CreateAnnouncementDto,
  ): Promise<Announcement> {
    try {
      const announcement = new this.announcementModel(createAnnouncementDto);

      const savedAnnouncement = await announcement.save();
      this.logger.log(`Announcement created successfully: ${savedAnnouncement._id}`);

      return savedAnnouncement.toObject();
    } catch (error: any) {
      this.logger.error(
        `Error creating announcement: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to create announcement');
    }
  }

  /**
   * Retrieves paginated list of announcements
   * @param query - Pagination and filter parameters
   * @returns Paginated announcements
   */
  async findAll(
    query: QueryDto,
  ): Promise<PaginatedResponse<Announcement>> {
    try {
      return await paginateQuery(this.announcementModel, {}, query);
    } catch (error: any) {
      this.logger.error(
        `Error retrieving announcements: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to retrieve announcements');
    }
  }

  /**
   * Retrieves a single announcement by ID
   * @param id - Announcement ID
   * @returns Announcement
   * @throws NotFoundException if announcement not found
   */
  async findOne(id: string): Promise<Announcement> {
    try {
      const announcement = await this.announcementModel.findById(id).exec();

      if (!announcement) {
        throw new NotFoundException(`Announcement with ID ${id} not found`);
      }

      return announcement.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error finding announcement: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find announcement');
    }
  }

  /**
   * Updates an announcement
   * @param id - Announcement ID
   * @param updateAnnouncementDto - Announcement update data
   * @returns Updated announcement
   * @throws NotFoundException if announcement not found
   */
  async update(
    id: string,
    updateAnnouncementDto: UpdateAnnouncementDto,
  ): Promise<Announcement> {
    try {
      const updatedAnnouncement = await this.announcementModel
        .findByIdAndUpdate(id, updateAnnouncementDto, { new: true })
        .exec();

      if (!updatedAnnouncement) {
        throw new NotFoundException(`Announcement with ID ${id} not found`);
      }

      this.logger.log(`Announcement updated successfully: ${updatedAnnouncement._id}`);
      return updatedAnnouncement.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error updating announcement: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to update announcement');
    }
  }

  /**
   * Deletes an announcement
   * @param id - Announcement ID
   * @returns Success message with deleted ID
   * @throws NotFoundException if announcement not found
   */
  async remove(id: string): Promise<{ message: string; id: string }> {
    try {
      const result = await this.announcementModel.findByIdAndDelete(id).exec();

      if (!result) {
        throw new NotFoundException(`Announcement with ID ${id} not found`);
      }

      this.logger.log(`Announcement deleted successfully: ${result._id}`);
      return { message: 'Announcement deleted successfully', id };
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error deleting announcement: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to delete announcement');
    }
  }
}
