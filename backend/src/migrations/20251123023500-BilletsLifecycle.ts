import { MigrationInterface, QueryRunner } from 'typeorm';

export class BilletsLifecycle20251123023500 implements MigrationInterface {
  name = 'BilletsLifecycle20251123023500';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "billets" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "barcode" text UNIQUE,
        "lengthMm" integer NOT NULL,
        "widthMm" integer NOT NULL,
        "heightMm" integer NOT NULL,
        "massKg" numeric(12,3) NOT NULL,
        "status" text NOT NULL DEFAULT 'COOLING',
        "smelting_task_id" uuid NOT NULL,
        "alloy_type_id" uuid NOT NULL,
        CONSTRAINT "PK_billets_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_billet_task" FOREIGN KEY ("smelting_task_id") REFERENCES "smelting_tasks"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_billet_alloy" FOREIGN KEY ("alloy_type_id") REFERENCES "alloy_types"("id") ON DELETE NO ACTION
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "billets"`);
  }
}
