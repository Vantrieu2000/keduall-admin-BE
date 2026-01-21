import {
  Injectable,
  ConflictException,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponse } from './dto/user-response.dto';

/**
 * Service for managing user operations
 * Handles CRUD operations and password hashing
 */
@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  private readonly SALT_ROUNDS = 10;

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /**
   * Creates a new user with hashed password
   * @param createUserDto - User creation data
   * @returns Created user without password field
   * @throws ConflictException if email already exists
   */
  async create(createUserDto: CreateUserDto): Promise<UserResponse> {
    try {
      // Hash the password before storing
      const hashedPassword = await bcrypt.hash(
        createUserDto.password,
        this.SALT_ROUNDS,
      );

      const user = new this.userModel({
        ...createUserDto,
        password: hashedPassword,
      });

      const savedUser = await user.save();
      this.logger.log(`User created successfully: ${savedUser.email}`);

      return this.toUserResponse(savedUser);
    } catch (error: any) {
      if (error.code === 11000) {
        // Duplicate key error (email already exists)
        throw new ConflictException('Email already exists');
      }
      this.logger.error(`Error creating user: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  /**
   * Finds a user by email address
   * @param email - User email
   * @returns User document or null if not found
   */
  async findByEmail(email: string): Promise<UserDocument | null> {
    try {
      return await this.userModel.findOne({ email: email.toLowerCase() }).exec();
    } catch (error: any) {
      this.logger.error(
        `Error finding user by email: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find user');
    }
  }

  /**
   * Finds a user by ID
   * @param id - User ID
   * @returns User document or null if not found
   */
  async findById(id: string): Promise<UserDocument | null> {
    try {
      return await this.userModel.findById(id).exec();
    } catch (error: any) {
      this.logger.error(
        `Error finding user by ID: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find user');
    }
  }

  /**
   * Updates a user's information
   * @param id - User ID
   * @param updateUserDto - User update data
   * @returns Updated user without password field
   * @throws NotFoundException if user not found
   * @throws ConflictException if email already exists
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserResponse> {
    try {
      const updateData: any = { ...updateUserDto };

      // Hash password if it's being updated
      if (updateUserDto.password) {
        updateData.password = await bcrypt.hash(
          updateUserDto.password,
          this.SALT_ROUNDS,
        );
      }

      const updatedUser = await this.userModel
        .findByIdAndUpdate(id, updateData, { new: true })
        .exec();

      if (!updatedUser) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      this.logger.log(`User updated successfully: ${updatedUser.email}`);
      return this.toUserResponse(updatedUser);
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error.code === 11000) {
        throw new ConflictException('Email already exists');
      }
      this.logger.error(`Error updating user: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to update user');
    }
  }

  /**
   * Deletes a user
   * @param id - User ID
   * @throws NotFoundException if user not found
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await this.userModel.findByIdAndDelete(id).exec();

      if (!result) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      this.logger.log(`User deleted successfully: ${result.email}`);
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error deleting user: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to delete user');
    }
  }

  /**
   * Converts a user document to UserResponse (excludes password)
   * @param user - User document
   * @returns User response DTO
   */
  private toUserResponse(user: UserDocument): UserResponse {
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt!,
      updatedAt: user.updatedAt,
    };
  }
}
