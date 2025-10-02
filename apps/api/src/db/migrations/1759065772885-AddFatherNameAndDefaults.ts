import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFatherNameAndDefaults1759065772885 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "patient"
            ADD COLUMN "fatherName" varchar(255) DEFAULT '';
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "patient"
            DROP COLUMN "fatherName";
        `);
  }
}
