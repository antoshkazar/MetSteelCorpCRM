import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BilletsController } from './billets.controller';
import { BilletsService } from './billets.service';
import { BilletEntity } from './entities/billet.entity';
import { SmeltingTaskEntity } from '../smelting-tasks/entities/smelting-task.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BilletEntity,
      SmeltingTaskEntity,
      AlloyTypeEntity,
    ]),
  ],
  controllers: [BilletsController],
  providers: [BilletsService],
  exports: [BilletsService],
})
export class BilletsModule {}
