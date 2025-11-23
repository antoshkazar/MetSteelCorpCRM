import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FurnacesController } from './furnaces.controller';
import { FurnacesService } from './furnaces.service';
import { FurnaceEntity } from './entities/furnace.entity';
import { FurnaceTypeEntity } from '../reference/entities/furnace-type.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FurnaceEntity,
      FurnaceTypeEntity,
      AlloyTypeEntity,
    ]),
  ],
  controllers: [FurnacesController],
  providers: [FurnacesService],
  exports: [FurnacesService],
})
export class FurnacesModule {}
