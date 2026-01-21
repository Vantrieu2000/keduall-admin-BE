import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Partnership, PartnershipDocument } from './schemas/partnership.schema';
import { CreatePartnershipDto } from './dto/create-partnership.dto';
import { UpdatePartnershipDto } from './dto/update-partnership.dto';
import { QueryDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { paginateQuery } from '../common/utils/pagination.helper';

/**
 * Service for managing Partnership operations
 * Handles CRUD operations following standard pattern
 */
@Injectable()
export class PartnershipsService {
  private readonly logger = new Logger(PartnershipsService.name);

  constructor(
    @InjectModel(Partnership.name)
    private readonly partnershipModel: Model<PartnershipDocument>,
  ) {}

  /**
   * Creates a new partnership
   * @param createPartnershipDto - Partnership creation data
   * @returns Created partnership
   */
  async create(
    createPartnershipDto: CreatePartnershipDto,
  ): Promise<Partnership> {
    try {
      const partnership = new this.partnershipModel(createPartnershipDto);

      const savedPartnership = await partnership.save();
      this.logger.log(`Partnership created successfully: ${savedPartnership._id}`);

      return savedPartnership.toObject();
    } catch (error: any) {
      this.logger.error(
        `Error creating partnership: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to create partnership');
    }
  }

  /**
   * Retrieves paginated list of partnerships
   * @param query - Pagination and filter parameters
   * @returns Paginated partnerships
   */
  async findAll(
    query: QueryDto,
  ): Promise<PaginatedResponse<Partnership>> {
    try {
      const filter = {};
      return await paginateQuery(this.partnershipModel, filter, query);
    } catch (error: any) {
      this.logger.error(
        `Error retrieving partnerships: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to retrieve partnerships');
    }
  }

  /**
   * Retrieves a single partnership by ID
   * @param id - Partnership ID
   * @returns Partnership
   * @throws NotFoundException if partnership not found
   */
  async findOne(id: string): Promise<Partnership> {
    try {
      const partnership = await this.partnershipModel.findById(id).exec();

      if (!partnership) {
        throw new NotFoundException(`Partnership with ID ${id} not found`);
      }

      return partnership.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error finding partnership: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find partnership');
    }
  }

  /**
   * Updates a partnership
   * @param id - Partnership ID
   * @param updatePartnershipDto - Partnership update data
   * @returns Updated partnership
   * @throws NotFoundException if partnership not found
   */
  async update(
    id: string,
    updatePartnershipDto: UpdatePartnershipDto,
  ): Promise<Partnership> {
    try {
      const updatedPartnership = await this.partnershipModel
        .findByIdAndUpdate(id, updatePartnershipDto, { new: true })
        .exec();

      if (!updatedPartnership) {
        throw new NotFoundException(`Partnership with ID ${id} not found`);
      }

      this.logger.log(`Partnership updated successfully: ${updatedPartnership._id}`);
      return updatedPartnership.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error updating partnership: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to update partnership');
    }
  }

  /**
   * Deletes a partnership
   * @param id - Partnership ID
   * @returns Delete response with message and id
   * @throws NotFoundException if partnership not found
   */
  async remove(id: string): Promise<{ message: string; id: string }> {
    try {
      const result = await this.partnershipModel.findByIdAndDelete(id).exec();

      if (!result) {
        throw new NotFoundException(`Partnership with ID ${id} not found`);
      }

      this.logger.log(`Partnership deleted successfully: ${result._id}`);
      return { message: 'Partnership deleted successfully', id };
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error deleting partnership: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to delete partnership');
    }
  }
}
