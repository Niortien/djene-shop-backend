import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeliveryDatesToOrder1777439258686 implements MigrationInterface {
    name = 'AddDeliveryDatesToOrder1777439258686';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "orders" ADD "estimatedDeliveryDate" date`);
        await queryRunner.query(`ALTER TABLE "orders" ADD "deliveredAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "deliveredAt"`);
        await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "estimatedDeliveryDate"`);
    }
}
