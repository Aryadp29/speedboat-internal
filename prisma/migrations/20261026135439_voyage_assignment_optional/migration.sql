-- DropForeignKey
ALTER TABLE "voyages" DROP CONSTRAINT "voyages_driver_id_fkey";

-- DropForeignKey
ALTER TABLE "voyages" DROP CONSTRAINT "voyages_vessel_id_fkey";

-- AlterTable
ALTER TABLE "voyages" ALTER COLUMN "vessel_id" DROP NOT NULL,
ALTER COLUMN "driver_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "voyages" ADD CONSTRAINT "voyages_vessel_id_fkey" FOREIGN KEY ("vessel_id") REFERENCES "vessels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voyages" ADD CONSTRAINT "voyages_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
