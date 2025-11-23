import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema20251123000000 implements MigrationInterface {
  name = 'InitialSchema20251123000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "fullName" text NOT NULL,
        "email" text NOT NULL,
        "phone" text,
        "role" text NOT NULL,
        "passwordHash" text NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "alloy_types" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "code" text NOT NULL,
        "name" text NOT NULL,
        "densityKgM3" numeric(10,2),
        "notes" text,
        CONSTRAINT "PK_alloy_types_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_alloy_types_code" UNIQUE ("code")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "furnace_types" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "code" text NOT NULL,
        "name" text NOT NULL,
        "description" text,
        CONSTRAINT "PK_furnace_types_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_furnace_types_code" UNIQUE ("code")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "machine_types" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "code" text NOT NULL,
        "name" text NOT NULL,
        "description" text,
        CONSTRAINT "PK_machine_types_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_machine_types_code" UNIQUE ("code")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "statuses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "scope" text NOT NULL,
        "code" text NOT NULL,
        "name" text NOT NULL,
        "description" text,
        CONSTRAINT "PK_statuses_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_status_scope_code" ON "statuses" ("scope", "code")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_status_scope_code"`);
    await queryRunner.query(`DROP TABLE "statuses"`);
    await queryRunner.query(`DROP TABLE "machine_types"`);
    await queryRunner.query(`DROP TABLE "furnace_types"`);
    await queryRunner.query(`DROP TABLE "alloy_types"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
