import { MigrationInterface, QueryRunner } from 'typeorm';

export class WarehouseStructure20251123024500 implements MigrationInterface {
  name = 'WarehouseStructure20251123024500';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "warehouses" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "warehouses"
        ADD COLUMN IF NOT EXISTS "name" text NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS "type" text DEFAULT 'COVERED',
        ADD COLUMN IF NOT EXISTS "lengthMm" integer DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "widthMm" integer DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "heightMm" integer DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "description" text
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "warehouse_zones" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "warehouse_zones"
        ADD COLUMN IF NOT EXISTS "warehouse_id" uuid,
        ADD COLUMN IF NOT EXISTS "code" text NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS "purpose" text DEFAULT 'STORAGE',
        ADD COLUMN IF NOT EXISTS "safetyParams" jsonb,
        ADD COLUMN IF NOT EXISTS "description" text
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_zone_warehouse'
        ) THEN
          ALTER TABLE "warehouse_zones"
            ADD CONSTRAINT "FK_zone_warehouse"
            FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id")
            ON DELETE CASCADE;
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "warehouse_cells" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "warehouse_cells"
        ADD COLUMN IF NOT EXISTS "zone_id" uuid,
        ADD COLUMN IF NOT EXISTS "code" text NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS "lengthMm" integer,
        ADD COLUMN IF NOT EXISTS "widthMm" integer,
        ADD COLUMN IF NOT EXISTS "heightMm" integer,
        ADD COLUMN IF NOT EXISTS "maxLoadKg" numeric(12,2),
        ADD COLUMN IF NOT EXISTS "status" text DEFAULT 'AVAILABLE',
        ADD COLUMN IF NOT EXISTS "currentLoadKg" numeric(12,2) DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "currentVolumeM3" numeric(10,3) DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "description" text
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_cell_zone'
        ) THEN
          ALTER TABLE "warehouse_cells"
            ADD CONSTRAINT "FK_cell_zone"
            FOREIGN KEY ("zone_id") REFERENCES "warehouse_zones"("id")
            ON DELETE CASCADE;
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "placement_history" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "placement_history"
        ADD COLUMN IF NOT EXISTS "billet_id" uuid,
        ADD COLUMN IF NOT EXISTS "from_zone_id" uuid,
        ADD COLUMN IF NOT EXISTS "to_zone_id" uuid,
        ADD COLUMN IF NOT EXISTS "from_cell_id" uuid,
        ADD COLUMN IF NOT EXISTS "to_cell_id" uuid,
        ADD COLUMN IF NOT EXISTS "user_id" uuid,
        ADD COLUMN IF NOT EXISTS "timestamp" timestamptz DEFAULT now(),
        ADD COLUMN IF NOT EXISTS "comment" text,
        ADD COLUMN IF NOT EXISTS "toPositionXmm" integer,
        ADD COLUMN IF NOT EXISTS "toPositionYmm" integer,
        ADD COLUMN IF NOT EXISTS "toPositionZmm" integer
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_billet'
        ) THEN
          ALTER TABLE "placement_history"
            ADD CONSTRAINT "FK_history_billet"
            FOREIGN KEY ("billet_id") REFERENCES "billets"("id")
            ON DELETE CASCADE;
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_from_zone'
        ) THEN
          ALTER TABLE "placement_history"
            ADD CONSTRAINT "FK_history_from_zone"
            FOREIGN KEY ("from_zone_id") REFERENCES "warehouse_zones"("id");
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_to_zone'
        ) THEN
          ALTER TABLE "placement_history"
            ADD CONSTRAINT "FK_history_to_zone"
            FOREIGN KEY ("to_zone_id") REFERENCES "warehouse_zones"("id");
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_from_cell'
        ) THEN
          ALTER TABLE "placement_history"
            ADD CONSTRAINT "FK_history_from_cell"
            FOREIGN KEY ("from_cell_id") REFERENCES "warehouse_cells"("id");
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_to_cell'
        ) THEN
          ALTER TABLE "placement_history"
            ADD CONSTRAINT "FK_history_to_cell"
            FOREIGN KEY ("to_cell_id") REFERENCES "warehouse_cells"("id");
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_history_user'
        ) THEN
          ALTER TABLE "placement_history"
            ADD CONSTRAINT "FK_history_user"
            FOREIGN KEY ("user_id") REFERENCES "users"("id");
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      ALTER TABLE "billets"
        ADD COLUMN IF NOT EXISTS "current_zone_id" uuid,
        ADD COLUMN IF NOT EXISTS "current_cell_id" uuid,
        ADD COLUMN IF NOT EXISTS "positionXmm" integer,
        ADD COLUMN IF NOT EXISTS "positionYmm" integer,
        ADD COLUMN IF NOT EXISTS "positionZmm" integer
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_billet_current_zone'
        ) THEN
          ALTER TABLE "billets"
            ADD CONSTRAINT "FK_billet_current_zone"
            FOREIGN KEY ("current_zone_id") REFERENCES "warehouse_zones"("id");
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints
          WHERE constraint_name = 'FK_billet_current_cell'
        ) THEN
          ALTER TABLE "billets"
            ADD CONSTRAINT "FK_billet_current_cell"
            FOREIGN KEY ("current_cell_id") REFERENCES "warehouse_cells"("id");
        END IF;
      END$$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "billets"
        DROP COLUMN IF EXISTS "current_zone_id",
        DROP COLUMN IF EXISTS "current_cell_id",
        DROP COLUMN IF EXISTS "positionXmm",
        DROP COLUMN IF EXISTS "positionYmm",
        DROP COLUMN IF EXISTS "positionZmm"
    `);
    await queryRunner.query(`
      ALTER TABLE "placement_history"
        DROP COLUMN IF EXISTS "billet_id",
        DROP COLUMN IF EXISTS "from_zone_id",
        DROP COLUMN IF EXISTS "to_zone_id",
        DROP COLUMN IF EXISTS "from_cell_id",
        DROP COLUMN IF EXISTS "to_cell_id",
        DROP COLUMN IF EXISTS "user_id",
        DROP COLUMN IF EXISTS "timestamp",
        DROP COLUMN IF EXISTS "toPositionXmm",
        DROP COLUMN IF EXISTS "toPositionYmm",
        DROP COLUMN IF EXISTS "toPositionZmm"
    `);
    await queryRunner.query(`
      ALTER TABLE "warehouse_cells"
        DROP COLUMN IF EXISTS "zone_id",
        DROP COLUMN IF EXISTS "lengthMm",
        DROP COLUMN IF EXISTS "widthMm",
        DROP COLUMN IF EXISTS "heightMm",
        DROP COLUMN IF EXISTS "maxLoadKg",
        DROP COLUMN IF EXISTS "status",
        DROP COLUMN IF EXISTS "currentLoadKg",
        DROP COLUMN IF EXISTS "currentVolumeM3",
        DROP COLUMN IF EXISTS "description"
    `);
    await queryRunner.query(`
      ALTER TABLE "warehouse_zones"
        DROP COLUMN IF EXISTS "warehouse_id",
        DROP COLUMN IF EXISTS "purpose",
        DROP COLUMN IF EXISTS "safetyParams",
        DROP COLUMN IF EXISTS "description"
    `);
    await queryRunner.query(`
      ALTER TABLE "warehouses"
        DROP COLUMN IF EXISTS "type",
        DROP COLUMN IF EXISTS "lengthMm",
        DROP COLUMN IF EXISTS "widthMm",
        DROP COLUMN IF EXISTS "heightMm",
        DROP COLUMN IF EXISTS "description"
    `);
  }
}
