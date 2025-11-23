import { MigrationInterface, QueryRunner } from 'typeorm';

export class ClientOrders20251123033000 implements MigrationInterface {
  name = 'ClientOrders20251123033000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "client_orders" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "client_orders"
        DROP COLUMN IF EXISTS "orderNumber"
    `);

    await queryRunner.query(`
      ALTER TABLE "client_orders"
        ADD COLUMN IF NOT EXISTS "clientName" text NOT NULL DEFAULT 'UNKNOWN',
        ADD COLUMN IF NOT EXISTS "clientCompany" text,
        ADD COLUMN IF NOT EXISTS "contactInfo" text,
        ADD COLUMN IF NOT EXISTS "requestedProducts" text,
        ADD COLUMN IF NOT EXISTS "desiredShipmentDate" timestamptz,
        ADD COLUMN IF NOT EXISTS "status" text NOT NULL DEFAULT 'NEW',
        ADD COLUMN IF NOT EXISTS "paymentStatus" text
    `);

    await queryRunner.query(`
      ALTER TABLE "client_orders"
        ALTER COLUMN "clientName" DROP DEFAULT
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "client_order_trips" (
        "order_id" uuid NOT NULL,
        "trip_id" uuid NOT NULL,
        CONSTRAINT "PK_client_order_trips" PRIMARY KEY ("order_id", "trip_id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "client_order_trips"
        ADD CONSTRAINT "FK_order_trip_order"
          FOREIGN KEY ("order_id") REFERENCES "client_orders"("id")
          ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "client_order_trips"
        ADD CONSTRAINT "FK_order_trip_trip"
          FOREIGN KEY ("trip_id") REFERENCES "trips"("id")
          ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "billets"
        ADD COLUMN IF NOT EXISTS "client_order_id" uuid
    `);

    await queryRunner.query(`
      ALTER TABLE "billets"
        ADD CONSTRAINT "FK_billet_client_order"
          FOREIGN KEY ("client_order_id") REFERENCES "client_orders"("id")
          ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "billets"
        DROP CONSTRAINT IF EXISTS "FK_billet_client_order"
    `);
    await queryRunner.query(`
      ALTER TABLE "billets"
        DROP COLUMN IF EXISTS "client_order_id"
    `);
    await queryRunner.query(`
      ALTER TABLE "client_order_trips"
        DROP CONSTRAINT IF EXISTS "FK_order_trip_order"
    `);
    await queryRunner.query(`
      ALTER TABLE "client_order_trips"
        DROP CONSTRAINT IF EXISTS "FK_order_trip_trip"
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "client_order_trips"`);
    await queryRunner.query(`
      ALTER TABLE "client_orders"
        DROP COLUMN IF EXISTS "clientName",
        DROP COLUMN IF EXISTS "clientCompany",
        DROP COLUMN IF EXISTS "contactInfo",
        DROP COLUMN IF EXISTS "requestedProducts",
        DROP COLUMN IF EXISTS "desiredShipmentDate",
        DROP COLUMN IF EXISTS "status",
        DROP COLUMN IF EXISTS "paymentStatus"
    `);
    await queryRunner.query(`
      ALTER TABLE "client_orders"
        ADD COLUMN IF NOT EXISTS "orderNumber" text
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS "client_orders"`);
  }
}
