import { MigrationInterface, QueryRunner } from 'typeorm';

export class PlacementHistoryTrip20251126120000 implements MigrationInterface {
  name = 'PlacementHistoryTrip20251126120000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'placement_history' AND column_name = 'action'
        ) THEN
          ALTER TABLE "placement_history"
            ADD COLUMN "action" text NOT NULL DEFAULT 'MOVE_CELL';
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'placement_history' AND column_name = 'trip_id'
        ) THEN
          ALTER TABLE "placement_history"
            ADD COLUMN "trip_id" uuid;
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_trip'
        ) THEN
          ALTER TABLE "placement_history"
            ADD CONSTRAINT "FK_history_trip"
            FOREIGN KEY ("trip_id") REFERENCES "trips"("id")
            ON DELETE SET NULL;
        END IF;
      END$$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_trip'
        ) THEN
          ALTER TABLE "placement_history"
            DROP CONSTRAINT "FK_history_trip";
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'placement_history' AND column_name = 'trip_id'
        ) THEN
          ALTER TABLE "placement_history"
            DROP COLUMN "trip_id";
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'placement_history' AND column_name = 'action'
        ) THEN
          ALTER TABLE "placement_history"
            DROP COLUMN "action";
        END IF;
      END$$;
    `);
  }
}
