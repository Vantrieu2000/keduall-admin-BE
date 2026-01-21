import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FAQ, FAQDocument } from './schemas/faq.schema';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { QueryDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { paginateQuery } from '../common/utils/pagination.helper';

/**
 * Service for managing FAQ operations
 * Handles CRUD operations, pagination, and search functionality
 */
@Injectable()
export class FaqsService {
  private readonly logger = new Logger(FaqsService.name);

  constructor(
    @InjectModel(FAQ.name)
    private readonly faqModel: Model<FAQDocument>,
  ) {}

  /**
   * Creates a new FAQ entry
   * @param createFaqDto - FAQ creation data
   * @param userId - ID of the user creating the entry
   * @returns Created FAQ entry
   */
  async create(
    createFaqDto: CreateFaqDto,
    userId: string,
  ): Promise<FAQ> {
    try {
      const faq = new this.faqModel({
        ...createFaqDto,
        createdBy: userId,
      });

      const savedEntry = await faq.save();
      this.logger.log(`FAQ entry created successfully: ${savedEntry._id}`);

      return savedEntry.toObject();
    } catch (error: any) {
      this.logger.error(
        `Error creating FAQ entry: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to create FAQ entry');
    }
  }

  /**
   * Retrieves paginated list of FAQ entries
   * @param query - Pagination and filter parameters
   * @returns Paginated FAQ entries
   */
  async findAll(query: QueryDto): Promise<PaginatedResponse<FAQ>> {
    try {
      const filter = {};
      return await paginateQuery(this.faqModel, filter, query);
    } catch (error: any) {
      this.logger.error(
        `Error retrieving FAQ entries: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to retrieve FAQ entries');
    }
  }

  /**
   * Retrieves a single FAQ entry by ID
   * @param id - FAQ entry ID
   * @returns FAQ entry
   * @throws NotFoundException if entry not found
   */
  async findOne(id: string): Promise<FAQ> {
    try {
      const entry = await this.faqModel.findById(id).exec();

      if (!entry) {
        throw new NotFoundException(`FAQ entry with ID ${id} not found`);
      }

      return entry.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error finding FAQ entry: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find FAQ entry');
    }
  }

  /**
   * Updates a FAQ entry (admin only)
   * @param id - FAQ entry ID
   * @param updateFaqDto - FAQ update data
   * @returns Updated FAQ entry
   * @throws NotFoundException if entry not found
   */
  async update(id: string, updateFaqDto: UpdateFaqDto): Promise<FAQ> {
    try {
      const updatedEntry = await this.faqModel
        .findByIdAndUpdate(id, updateFaqDto, { new: true })
        .exec();

      if (!updatedEntry) {
        throw new NotFoundException(`FAQ entry with ID ${id} not found`);
      }

      this.logger.log(`FAQ entry updated successfully: ${updatedEntry._id}`);
      return updatedEntry.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error updating FAQ entry: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to update FAQ entry');
    }
  }

  /**
   * Deletes a FAQ entry (admin only)
   * @param id - FAQ entry ID
   * @throws NotFoundException if entry not found
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await this.faqModel.findByIdAndDelete(id).exec();

      if (!result) {
        throw new NotFoundException(`FAQ entry with ID ${id} not found`);
      }

      this.logger.log(`FAQ entry deleted successfully: ${result._id}`);
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error deleting FAQ entry: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to delete FAQ entry');
    }
  }

  /**
   * Searches FAQ entries by query string
   * @param searchQuery - Search query string
   * @param query - Pagination parameters
   * @returns Paginated search results
   */
  async search(
    searchQuery: string,
    query: QueryDto,
  ): Promise<PaginatedResponse<FAQ>> {
    try {
      const filter = {
        $text: { $search: searchQuery },
      };
      return await paginateQuery(this.faqModel, filter, query);
    } catch (error: any) {
      this.logger.error(
        `Error searching FAQ entries: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to search FAQ entries');
    }
  }
}
