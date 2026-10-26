-- DropIndex
DROP INDEX "expenses_trip_id_idx";

-- AlterTable
ALTER TABLE "expenses" ADD COLUMN     "voided_at" TIMESTAMPTZ(3),
ADD COLUMN     "voided_by" TEXT;

-- CreateIndex
CREATE INDEX "expenses_trip_id_voided_at_idx" ON "expenses"("trip_id", "voided_at");

-- AddForeignKey
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_voided_by_fkey" FOREIGN KEY ("voided_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
