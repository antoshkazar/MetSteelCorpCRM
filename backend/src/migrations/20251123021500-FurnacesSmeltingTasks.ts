import { MigrationInterface, QueryRunner } from 'typeorm';

export class FurnacesSmeltingTasks20251123021500 implements MigrationInterface {
  name = 'FurnacesSmeltingTasks20251123021500';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "furnaces" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "name" text NOT NULL,
        "maxVolumeM3" numeric(10,3) NOT NULL,
        "maxMassKg" numeric(12,2) NOT NULL,
        "typicalSmeltingTimeMinutes" integer NOT NULL,
        "status" text NOT NULL DEFAULT 'IN_SERVICE',
        "furnace_type_id" uuid NOT NULL,
        CONSTRAINT "PK_furnaces_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_furnace_type" FOREIGN KEY ("furnace_type_id") REFERENCES "furnace_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "furnaces_supported_alloy_types" (
        "furnace_id" uuid NOT NULL,
        "alloy_type_id" uuid NOT NULL,
        CONSTRAINT "PK_furnace_alloy" PRIMARY KEY ("furnace_id", "alloy_type_id"),
        CONSTRAINT "FK_furnace_supported" FOREIGN KEY ("furnace_id") REFERENCES "furnaces"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_alloy_supported" FOREIGN KEY ("alloy_type_id") REFERENCES "alloy_types"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "smelting_tasks" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "plannedVolumeM3" numeric(10,3) NOT NULL,
        "plannedMassKg" numeric(12,2) NOT NULL,
        "plannedStartAt" timestamptz NOT NULL,
        "plannedEndAt" timestamptz NOT NULL,
        "actualStartAt" timestamptz,
        "actualEndAt" timestamptz,
        "status" text NOT NULL DEFAULT 'PLANNED',
        "notes" text,
        "furnace_id" uuid NOT NULL,
        "alloy_type_id" uuid NOT NULL,
        "responsible_user_id" uuid NOT NULL,
        CONSTRAINT "PK_smelting_tasks_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_task_furnace" FOREIGN KEY ("furnace_id") REFERENCES "furnaces"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_task_alloy" FOREIGN KEY ("alloy_type_id") REFERENCES "alloy_types"("id") ON DELETE NO ACTION,
        CONSTRAINT "FK_task_user" FOREIGN KEY ("responsible_user_id") REFERENCES "users"("id") ON DELETE NO ACTION
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "smelting_tasks"`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS "furnaces_supported_alloy_types"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "furnaces"`);
  }
}
