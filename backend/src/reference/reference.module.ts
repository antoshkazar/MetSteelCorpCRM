import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReferenceController } from './reference.controller';
import { ReferenceService } from './reference.service';
import { AlloyTypeEntity } from './entities/alloy-type.entity';
import { FurnaceTypeEntity } from './entities/furnace-type.entity';
import { MachineTypeEntity } from './entities/machine-type.entity';
import { StatusEntity } from './entities/status.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AlloyTypeEntity,
      FurnaceTypeEntity,
      MachineTypeEntity,
      StatusEntity,
    ]),
  ],
  controllers: [ReferenceController],
  providers: [ReferenceService],
  exports: [ReferenceService],
})
export class ReferenceModule {}
