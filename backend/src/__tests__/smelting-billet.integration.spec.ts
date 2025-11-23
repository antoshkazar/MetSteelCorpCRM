import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Repository } from 'typeorm';
import request from 'supertest';
import { newDb } from 'pg-mem';
import { FurnacesModule } from '../furnaces/furnaces.module';
import { SmeltingTasksModule } from '../smelting-tasks/smelting-tasks.module';
import { BilletsModule } from '../billets/billets.module';
import { UsersModule } from '../users/users.module';
import { ReferenceModule } from '../reference/reference.module';
import { CommonModule } from '../common/common.module';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole, UserEntity } from '../users/entities/user.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';
import { FurnaceTypeEntity } from '../reference/entities/furnace-type.entity';
import { FurnaceEntity } from '../furnaces/entities/furnace.entity';
import { SmeltingTaskEntity } from '../smelting-tasks/entities/smelting-task.entity';
import { BilletEntity } from '../billets/entities/billet.entity';
import { WarehouseEntity } from '../warehouses/entities/warehouse.entity';
import { WarehouseZoneEntity } from '../warehouses/entities/warehouse-zone.entity';
import { WarehouseCellEntity } from '../warehouses/entities/warehouse-cell.entity';
import { PlacementHistoryEntity } from '../warehouses/entities/placement-history.entity';
import { ClientOrderEntity } from '../orders/entities/client-order.entity';
import { MachineEntity } from '../logistics/entities/machine.entity';
import { TripEntity } from '../logistics/entities/trip.entity';
import { TripBilletEntity } from '../logistics/entities/trip-billet.entity';
import { randomUUID } from 'crypto';

jest.setTimeout(20000);

describe('Smelting to billets integration', () => {
  let app: INestApplication;
  let alloyRepo: Repository<AlloyTypeEntity>;
  let furnaceRepo: Repository<FurnaceEntity>;
  let furnaceTypeRepo: Repository<FurnaceTypeEntity>;
  let userRepo: Repository<UserEntity>;
  let alloy: AlloyTypeEntity;
  let furnace: FurnaceEntity;
  let responsibleUser: UserEntity;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRootAsync({
          useFactory: async () => ({
            type: 'postgres',
            entities: [
              UserEntity,
              AlloyTypeEntity,
              FurnaceTypeEntity,
              FurnaceEntity,
              SmeltingTaskEntity,
              BilletEntity,
              WarehouseEntity,
              WarehouseZoneEntity,
              WarehouseCellEntity,
              PlacementHistoryEntity,
              ClientOrderEntity,
              MachineEntity,
              TripEntity,
              TripBilletEntity,
            ],
            synchronize: true,
          }),
          dataSourceFactory: async (options) => {
            const db = newDb({ autoCreateForeignKeyIndices: true });
            db.public.registerFunction({
              name: 'version',
              returns: 'text',
              implementation: () => 'pg-mem',
            });
            db.public.registerFunction({
              name: 'current_database',
              returns: 'text',
              implementation: () => 'pg-mem',
            });
            db.public.registerFunction({
              name: 'uuid_generate_v4',
              returns: 'uuid',
              implementation: () => randomUUID(),
              impure: true,
            });
            const dataSource =
              await db.adapters.createTypeormDataSource(options);
            return dataSource.initialize();
          },
        }),
        CommonModule,
        UsersModule,
        ReferenceModule,
        FurnacesModule,
        BilletsModule,
        SmeltingTasksModule,
        AuthModule,
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: any) => {
          const req = context.switchToHttp().getRequest();
          req.user = { userId: 'test-admin', role: UserRole.ADMIN };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({
        canActivate: () => true,
      })
      .compile();

    app = testingModule.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();

    alloyRepo = testingModule.get(getRepositoryToken(AlloyTypeEntity));
    furnaceRepo = testingModule.get(getRepositoryToken(FurnaceEntity));
    furnaceTypeRepo = testingModule.get(getRepositoryToken(FurnaceTypeEntity));
    userRepo = testingModule.get(getRepositoryToken(UserEntity));

    alloy = await alloyRepo.save(
      alloyRepo.create({
        code: 'AL-INT',
        name: 'Integration Alloy',
        densityKgM3: 7800,
      }),
    );

    const furnaceType = await furnaceTypeRepo.save(
      furnaceTypeRepo.create({
        code: 'FT-INT',
        name: 'Integration Furnace Type',
      }),
    );

    responsibleUser = await userRepo.save(
      userRepo.create({
        fullName: 'Shift Manager',
        email: 'shift@example.com',
        role: UserRole.SHIFT_MANAGER,
        passwordHash: 'hashed',
        isActive: true,
      }),
    );

    furnace = await furnaceRepo.save(
      furnaceRepo.create({
        name: 'Integration Furnace',
        furnaceType,
        supportedAlloyTypes: [alloy],
        maxVolumeM3: 20,
        maxMassKg: 10000,
        typicalSmeltingTimeMinutes: 90,
      }),
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates, completes smelting task and exposes billets via API', async () => {
    const server = app.getHttpServer();
    const plannedStart = new Date();
    const plannedEnd = new Date(plannedStart.getTime() + 60 * 60 * 1000);

    const createResponse = await request(server)
      .post('/api/smelting-tasks')
      .send({
        furnaceId: furnace.id,
        alloyTypeId: alloy.id,
        responsibleUserId: responsibleUser.id,
        plannedVolumeM3: 5,
        plannedMassKg: 500,
        plannedStartAt: plannedStart.toISOString(),
        plannedEndAt: plannedEnd.toISOString(),
      })
      .expect(201);

    const taskId = createResponse.body.id;

    await request(server)
      .post(`/api/smelting-tasks/${taskId}/start`)
      .send({})
      .expect(201);

    const completeResponse = await request(server)
      .post(`/api/smelting-tasks/${taskId}/complete`)
      .send({
        billets: [
          {
            lengthMm: 500,
            widthMm: 200,
            heightMm: 200,
            massKg: 50,
            quantity: 2,
          },
        ],
      });
    expect(completeResponse.status).toBe(201);

    const billetsResponse = await request(server)
      .get('/api/billets')
      .expect(200);

    expect(Array.isArray(billetsResponse.body)).toBe(true);
    expect(billetsResponse.body).toHaveLength(2);
    expect(billetsResponse.body[0].smeltingTask.id).toBe(taskId);
    expect(billetsResponse.body[0].alloyType.id).toBe(alloy.id);
  });
});
