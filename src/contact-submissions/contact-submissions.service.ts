import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ContactSubmission,
  ContactSubmissionDocument,
} from './schemas/contact-submission.schema';
import { CreateContactSubmissionDto } from './dto/create-contact-submission.dto';
import { UpdateContactSubmissionDto } from './dto/update-contact-submission.dto';
import { QueryDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { paginateQuery } from '../common/utils/pagination.helper';

/**
 * ContactSubmissions Service
 * Handles business logic for contact submission management
 */
@Injectable()
export class ContactSubmissionsService {
  private readonly logger = new Logger(ContactSubmissionsService.name);

  constructor(
    @InjectModel(ContactSubmission.name)
    private readonly contactSubmissionModel: Model<ContactSubmissionDocument>,
  ) {}

  /**
   * Creates a new contact submission
   * @param createContactSubmissionDto - Contact submission creation data
   * @returns Created contact submission
   */
  async create(
    createContactSubmissionDto: CreateContactSubmissionDto,
  ): Promise<ContactSubmission> {
    try {
      const contactSubmission = new this.contactSubmissionModel(
        createContactSubmissionDto,
      );

      const savedSubmission = await contactSubmission.save();
      this.logger.log(
        `Contact submission created successfully: ${savedSubmission._id}`,
      );

      return savedSubmission.toObject();
    } catch (error: any) {
      this.logger.error(
        `Error creating contact submission: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        'Failed to create contact submission',
      );
    }
  }

  /**
   * Retrieves paginated list of contact submissions
   * @param query - Pagination and filter parameters
   * @returns Paginated contact submissions
   */
  async findAll(
    query: QueryDto,
  ): Promise<PaginatedResponse<ContactSubmission>> {
    try {
      const filter = {};
      return await paginateQuery(this.contactSubmissionModel, filter, query);
    } catch (error: any) {
      this.logger.error(
        `Error retrieving contact submissions: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        'Failed to retrieve contact submissions',
      );
    }
  }

  /**
   * Retrieves a single contact submission by ID
   * @param id - Contact submission ID
   * @returns Contact submission
   * @throws NotFoundException if contact submission not found
   */
  async findOne(id: string): Promise<ContactSubmission> {
    try {
      const contactSubmission = await this.contactSubmissionModel
        .findById(id)
        .exec();

      if (!contactSubmission) {
        throw new NotFoundException(
          `Contact submission with ID ${id} not found`,
        );
      }

      return contactSubmission.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error finding contact submission: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        'Failed to find contact submission',
      );
    }
  }

  /**
   * Updates a contact submission
   * @param id - Contact submission ID
   * @param updateContactSubmissionDto - Contact submission update data
   * @returns Updated contact submission
   * @throws NotFoundException if contact submission not found
   */
  async update(
    id: string,
    updateContactSubmissionDto: UpdateContactSubmissionDto,
  ): Promise<ContactSubmission> {
    try {
      const updatedSubmission = await this.contactSubmissionModel
        .findByIdAndUpdate(id, updateContactSubmissionDto, { new: true })
        .exec();

      if (!updatedSubmission) {
        throw new NotFoundException(
          `Contact submission with ID ${id} not found`,
        );
      }

      this.logger.log(
        `Contact submission updated successfully: ${updatedSubmission._id}`,
      );
      return updatedSubmission.toObject();
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error updating contact submission: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        'Failed to update contact submission',
      );
    }
  }

  /**
   * Deletes a contact submission
   * @param id - Contact submission ID
   * @returns Success message with deleted ID
   * @throws NotFoundException if contact submission not found
   */
  async remove(id: string): Promise<{ message: string; id: string }> {
    try {
      const result = await this.contactSubmissionModel
        .findByIdAndDelete(id)
        .exec();

      if (!result) {
        throw new NotFoundException(
          `Contact submission with ID ${id} not found`,
        );
      }

      this.logger.log(`Contact submission deleted successfully: ${result._id}`);
      return {
        message: 'Contact submission deleted successfully',
        id: result._id.toString(),
      };
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error deleting contact submission: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        'Failed to delete contact submission',
      );
    }
  }
}
