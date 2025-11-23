import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SmeltingTasksController } from './smelting-tasks.controller';
import { SmeltingTasksService } from './smelting-tasks.service';
import { SmeltingTaskEntity } from './entities/smelting-task.entity';
import { FurnaceEntity } from '../furnaces/entities/furnace.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';
import { UserEntity } from '../users/entities/user.entity';
import { BilletsModule } from '../billets/billets.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SmeltingTaskEntity,
      FurnaceEntity,
      AlloyTypeEntity,
      UserEntity,
    ]),
    BilletsModule,
  ],
  controllers: [SmeltingTasksController],
  providers: [SmeltingTasksService],
})
export class SmeltingTasksModule {}
