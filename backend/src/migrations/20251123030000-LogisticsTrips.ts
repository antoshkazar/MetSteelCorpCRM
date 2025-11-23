import { MigrationInterface, QueryRunner } from 'typeorm';

export class LogisticsTrips20251123030000 implements MigrationInterface {
  name = 'LogisticsTrips20251123030000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "machines" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "machines"
        ADD COLUMN IF NOT EXISTS "machineType" text NOT NULL DEFAULT 'GENERIC',
        ADD COLUMN IF NOT EXISTS "registrationNumber" text NOT NULL,
        ADD COLUMN IF NOT EXISTS "bodyLengthMm" integer NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "bodyWidthMm" integer NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "bodyHeightMm" integer NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "loadCapacityKg" numeric(12,2) NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "ownershipType" text NOT NULL DEFAULT 'OWNED',
        ADD COLUMN IF NOT EXISTS "status" text NOT NULL DEFAULT 'AVAILABLE'
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_indexes WHERE indexname = 'UQ_machines_registration'
        ) THEN
          CREATE UNIQUE INDEX "UQ_machines_registration"
            ON "machines" ("registrationNumber");
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "trips" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "trips"
        ADD COLUMN IF NOT EXISTS "machine_id" uuid NOT NULL,
        ADD COLUMN IF NOT EXISTS "origin" text NOT NULL,
        ADD COLUMN IF NOT EXISTS "destination" text NOT NULL,
        ADD COLUMN IF NOT EXISTS "plannedDepartureAt" timestamptz NOT NULL,
        ADD COLUMN IF NOT EXISTS "plannedArrivalAt" timestamptz NOT NULL,
        ADD COLUMN IF NOT EXISTS "actualDepartureAt" timestamptz,
        ADD COLUMN IF NOT EXISTS "actualArrivalAt" timestamptz,
        ADD COLUMN IF NOT EXISTS "status" text NOT NULL DEFAULT 'PLANNED',
        ADD COLUMN IF NOT EXISTS "volumeUtilization" numeric(5,3) NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "loadUtilization" numeric(5,3) NOT NULL DEFAULT 0
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_trips_machine'
        ) THEN
          ALTER TABLE "trips"
            ADD CONSTRAINT "FK_trips_machine"
            FOREIGN KEY ("machine_id") REFERENCES "machines"("id")
            ON DELETE SET NULL;
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "trip_billets" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "trip_billets"
        ADD COLUMN IF NOT EXISTS "trip_id" uuid NOT NULL,
        ADD COLUMN IF NOT EXISTS "billet_id" uuid NOT NULL,
        ADD COLUMN IF NOT EXISTS "layerIndex" integer NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "positionIndex" integer NOT NULL DEFAULT 0
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_trip_billet_trip'
        ) THEN
          ALTER TABLE "trip_billets"
            ADD CONSTRAINT "FK_trip_billet_trip"
            FOREIGN KEY ("trip_id") REFERENCES "trips"("id")
            ON DELETE CASCADE;
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_trip_billet_billet'
        ) THEN
          ALTER TABLE "trip_billets"
            ADD CONSTRAINT "FK_trip_billet_billet"
            FOREIGN KEY ("billet_id") REFERENCES "billets"("id")
            ON DELETE CASCADE;
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_indexes WHERE indexname = 'UQ_trip_billet_pair'
        ) THEN
          CREATE UNIQUE INDEX "UQ_trip_billet_pair"
            ON "trip_billets" ("trip_id", "billet_id");
        END IF;
      END$$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "trip_billets"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "trips"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "machines"`);
  }
}
