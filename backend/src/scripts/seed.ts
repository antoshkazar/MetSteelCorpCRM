import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/entities/user.entity';
import { ReferenceService } from '../reference/reference.service';
import { StatusScope } from '../reference/entities/status.entity';

const DEFAULT_PASSWORD = process.env.SEED_USER_PASSWORD || 'SteelPass123!';

async function bootstrap() {
  const appContext = await NestFactory.createApplicationContext(AppModule);
  const dataSource = appContext.get(DataSource);
  const usersService = appContext.get(UsersService);
  const referenceService = appContext.get(ReferenceService);

  await dataSource.runMigrations();

  await seedReferenceData(referenceService);

  const seedUsers: Array<{ fullName: string; email: string; role: UserRole }> = [
    { fullName: 'Owner One', email: 'owner@steelplant.local', role: UserRole.OWNER },
    { fullName: 'Shift Manager One', email: 'shift.manager@steelplant.local', role: UserRole.SHIFT_MANAGER },
    {
      fullName: 'Shift Manager Two',
      email: 'shift.manager.night@steelplant.local',
      role: UserRole.SHIFT_MANAGER,
    },
    {
      fullName: 'Furnace Operator Anna',
      email: 'operator.anna@steelplant.local',
      role: UserRole.FURNACE_OPERATOR,
    },
    {
      fullName: 'Furnace Operator Boris',
      email: 'operator.boris@steelplant.local',
      role: UserRole.FURNACE_OPERATOR,
    },
    {
      fullName: 'Warehouse Worker Alex',
      email: 'warehouse.alex@steelplant.local',
      role: UserRole.WAREHOUSE_WORKER,
    },
    {
      fullName: 'Warehouse Worker Maria',
      email: 'warehouse.maria@steelplant.local',
      role: UserRole.WAREHOUSE_WORKER,
    },
    {
      fullName: 'Logistician One',
      email: 'logistics.plan@steelplant.local',
      role: UserRole.LOGISTICIAN,
    },
    {
      fullName: 'Logistician Two',
      email: 'logistics.ops@steelplant.local',
      role: UserRole.LOGISTICIAN,
    },
    {
      fullName: 'Admin Operations',
      email: 'admin.ops@steelplant.local',
      role: UserRole.ADMIN,
    },
    {
      fullName: 'Admin Support',
      email: 'admin.support@steelplant.local',
      role: UserRole.ADMIN,
    },
  ];

  for (const user of seedUsers) {
    await usersService.upsertSeedUser(user.fullName, user.email, user.role, DEFAULT_PASSWORD);
  }

  await appContext.close();
  console.log('Seed users created. Default password:', DEFAULT_PASSWORD);
}

async function seedReferenceData(referenceService: ReferenceService) {
  const alloyTypes = [
    { code: 'CARBON_LOW', name: 'Low-carbon Steel', densityKgM3: 7850 },
    { code: 'STAINLESS_304', name: 'Stainless 304', densityKgM3: 8000 },
    { code: 'ALUMINUM_6061', name: 'Aluminum 6061', densityKgM3: 2700 },
  ];

  for (const alloy of alloyTypes) {
    await referenceService.upsertAlloyType(alloy);
  }

  const furnaceTypes = [
    { code: 'ARC', name: 'Electric Arc Furnace' },
    { code: 'INDUCTION', name: 'Medium-frequency Induction Furnace' },
    { code: 'CUPOLA', name: 'Cupola Furnace' },
  ];
  for (const furnace of furnaceTypes) {
    await referenceService.upsertFurnaceType(furnace);
  }

  const machineTypes = [
    {
      code: 'TRUCK_SMALL',
      name: 'Small Flatbed Truck',
      description: 'Up to 5t payload',
    },
    {
      code: 'TRUCK_MEDIUM',
      name: 'Medium Truck',
      description: 'Up to 12t payload',
    },
    {
      code: 'TRUCK_LONG',
      name: 'Long Truck',
      description: 'Extended trailer for oversized billets',
    },
  ];
  for (const machine of machineTypes) {
    await referenceService.upsertMachineType(machine);
  }

  const statusSeeds = [
    { scope: StatusScope.SMELTING_TASK, code: 'PLANNED', name: 'Planned' },
    {
      scope: StatusScope.SMELTING_TASK,
      code: 'IN_PROGRESS',
      name: 'In progress',
    },
    { scope: StatusScope.SMELTING_TASK, code: 'COMPLETED', name: 'Completed' },
    { scope: StatusScope.SMELTING_TASK, code: 'CANCELLED', name: 'Cancelled' },
    { scope: StatusScope.BILLET, code: 'COOLING', name: 'Cooling' },
    { scope: StatusScope.BILLET, code: 'STORED', name: 'Stored' },
    { scope: StatusScope.BILLET, code: 'LOADING', name: 'Loading' },
    { scope: StatusScope.BILLET, code: 'SHIPPED', name: 'Shipped' },
    { scope: StatusScope.TRIP, code: 'PLANNED', name: 'Planned' },
    { scope: StatusScope.TRIP, code: 'APPROVED', name: 'Approved' },
    { scope: StatusScope.TRIP, code: 'IN_TRANSIT', name: 'In transit' },
    { scope: StatusScope.TRIP, code: 'COMPLETED', name: 'Completed' },
    { scope: StatusScope.CLIENT_ORDER, code: 'DRAFT', name: 'Draft' },
    { scope: StatusScope.CLIENT_ORDER, code: 'CONFIRMED', name: 'Confirmed' },
    {
      scope: StatusScope.CLIENT_ORDER,
      code: 'PARTIALLY_FULFILLED',
      name: 'Partially fulfilled',
    },
    { scope: StatusScope.CLIENT_ORDER, code: 'FULFILLED', name: 'Fulfilled' },
    { scope: StatusScope.CLIENT_ORDER, code: 'CANCELLED', name: 'Cancelled' },
  ];
  for (const status of statusSeeds) {
    await referenceService.upsertStatus(status);
  }

  console.log('Reference data seeded:', {
    alloyTypes: alloyTypes.length,
    furnaceTypes: furnaceTypes.length,
    machineTypes: machineTypes.length,
    statuses: statusSeeds.length,
  });
}

bootstrap().catch((error) => {
  console.error('Seed script failed', error);
  process.exit(1);
});
