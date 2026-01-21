import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PartnershipsService } from './partnerships.service';
import { PartnershipsController } from './partnerships.controller';
import { Partnership, PartnershipSchema } from './schemas/partnership.schema';

/**
 * Partnerships Module
 * Provides partnership management functionality
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Partnership.name, schema: PartnershipSchema },
    ]),
  ],
  controllers: [PartnershipsController],
  providers: [PartnershipsService],
  exports: [PartnershipsService],
})
export class PartnershipsModule {}
