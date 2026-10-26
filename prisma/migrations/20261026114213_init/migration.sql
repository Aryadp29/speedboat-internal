-- CreateEnum
CREATE TYPE "Role" AS ENUM ('owner', 'sopir', 'abk');

-- CreateEnum
CREATE TYPE "VesselStatus" AS ENUM ('aktif', 'perawatan');

-- CreateEnum
CREATE TYPE "Direction" AS ENUM ('berangkat', 'pulang');

-- CreateEnum
CREATE TYPE "CompletenessStatus" AS ENUM ('belum', 'sebagian', 'lengkap');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('menunggu', 'terverifikasi', 'dikembalikan');

-- CreateEnum
CREATE TYPE "ExpenseType" AS ENUM ('bbm', 'lainnya');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "phone" VARCHAR(20),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vessels" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "capacity" INTEGER NOT NULL,
    "status" "VesselStatus" NOT NULL DEFAULT 'aktif',
    "document_expiry_date" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "vessels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "routes" (
    "id" TEXT NOT NULL,
    "origin" VARCHAR(100) NOT NULL,
    "destination" VARCHAR(100) NOT NULL,
    "fare" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "routes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "schedules" (
    "id" TEXT NOT NULL,
    "route_id" TEXT NOT NULL,
    "departure_time" VARCHAR(5) NOT NULL,
    "voyage_number" INTEGER NOT NULL,
    "direction" "Direction" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voyages" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "voyage_number" INTEGER NOT NULL,
    "vessel_id" TEXT NOT NULL,
    "driver_id" TEXT NOT NULL,
    "is_dummy" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "voyages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voyage_crew" (
    "id" TEXT NOT NULL,
    "voyage_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "is_recorder" BOOLEAN NOT NULL DEFAULT false,
    "is_dummy" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "voyage_crew_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trips" (
    "id" TEXT NOT NULL,
    "voyage_id" TEXT NOT NULL,
    "schedule_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "actual_departure" TIMESTAMPTZ(3),
    "actual_arrival" TIMESTAMPTZ(3),
    "issue_notes" TEXT,
    "driver_filled_by" TEXT,
    "driver_filled_at" TIMESTAMPTZ(3),
    "passenger_count" INTEGER,
    "crew_filled_by" TEXT,
    "crew_filled_at" TIMESTAMPTZ(3),
    "completeness_status" "CompletenessStatus" NOT NULL DEFAULT 'belum',
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'menunggu',
    "verified_by" TEXT,
    "verified_at" TIMESTAMPTZ(3),
    "verification_notes" TEXT,
    "is_dummy" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "expenses" (
    "id" TEXT NOT NULL,
    "trip_id" TEXT NOT NULL,
    "type" "ExpenseType" NOT NULL,
    "liters" DECIMAL(10,2),
    "amount" INTEGER NOT NULL,
    "description" TEXT,
    "receipt_photo_path" TEXT,
    "created_by" TEXT NOT NULL,
    "is_dummy" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "revenues" (
    "id" TEXT NOT NULL,
    "trip_id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "source" VARCHAR(50) NOT NULL DEFAULT 'penumpang',
    "is_dummy" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "revenues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_records" (
    "id" TEXT NOT NULL,
    "vessel_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "service_type" VARCHAR(100) NOT NULL,
    "cost" INTEGER NOT NULL,
    "description" TEXT,
    "source_trip_id" TEXT,
    "is_dummy" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "maintenance_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "predictions" (
    "id" TEXT NOT NULL,
    "target_date" DATE NOT NULL,
    "schedule_id" TEXT NOT NULL,
    "predicted_passengers" INTEGER NOT NULL,
    "predicted_fuel_liters" DECIMAL(10,2) NOT NULL,
    "method" VARCHAR(50) NOT NULL,
    "is_dummy" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "predictions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "entity" VARCHAR(100) NOT NULL,
    "entity_id" TEXT NOT NULL,
    "timestamp" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "vessels_name_key" ON "vessels"("name");

-- CreateIndex
CREATE UNIQUE INDEX "routes_origin_destination_key" ON "routes"("origin", "destination");

-- CreateIndex
CREATE INDEX "schedules_voyage_number_direction_idx" ON "schedules"("voyage_number", "direction");

-- CreateIndex
CREATE UNIQUE INDEX "schedules_route_id_voyage_number_direction_key" ON "schedules"("route_id", "voyage_number", "direction");

-- CreateIndex
CREATE INDEX "voyages_date_idx" ON "voyages"("date");

-- CreateIndex
CREATE INDEX "voyages_vessel_id_idx" ON "voyages"("vessel_id");

-- CreateIndex
CREATE UNIQUE INDEX "voyages_date_voyage_number_key" ON "voyages"("date", "voyage_number");

-- CreateIndex
CREATE INDEX "voyage_crew_user_id_idx" ON "voyage_crew"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "voyage_crew_voyage_id_user_id_key" ON "voyage_crew"("voyage_id", "user_id");

-- CreateIndex
CREATE INDEX "trips_date_idx" ON "trips"("date");

-- CreateIndex
CREATE INDEX "trips_verification_status_idx" ON "trips"("verification_status");

-- CreateIndex
CREATE UNIQUE INDEX "trips_voyage_id_schedule_id_key" ON "trips"("voyage_id", "schedule_id");

-- CreateIndex
CREATE INDEX "expenses_trip_id_idx" ON "expenses"("trip_id");

-- CreateIndex
CREATE INDEX "revenues_trip_id_idx" ON "revenues"("trip_id");

-- CreateIndex
CREATE INDEX "maintenance_records_vessel_id_idx" ON "maintenance_records"("vessel_id");

-- CreateIndex
CREATE INDEX "maintenance_records_date_idx" ON "maintenance_records"("date");

-- CreateIndex
CREATE INDEX "predictions_target_date_idx" ON "predictions"("target_date");

-- CreateIndex
CREATE UNIQUE INDEX "predictions_target_date_schedule_id_method_key" ON "predictions"("target_date", "schedule_id", "method");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "audit_logs_timestamp_idx" ON "audit_logs"("timestamp");

-- CreateIndex
CREATE INDEX "audit_logs_entity_entity_id_idx" ON "audit_logs"("entity", "entity_id");

-- AddForeignKey
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_route_id_fkey" FOREIGN KEY ("route_id") REFERENCES "routes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voyages" ADD CONSTRAINT "voyages_vessel_id_fkey" FOREIGN KEY ("vessel_id") REFERENCES "vessels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voyages" ADD CONSTRAINT "voyages_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voyage_crew" ADD CONSTRAINT "voyage_crew_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voyage_crew" ADD CONSTRAINT "voyage_crew_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_voyage_id_fkey" FOREIGN KEY ("voyage_id") REFERENCES "voyages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_driver_filled_by_fkey" FOREIGN KEY ("driver_filled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_crew_filled_by_fkey" FOREIGN KEY ("crew_filled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "revenues" ADD CONSTRAINT "revenues_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_vessel_id_fkey" FOREIGN KEY ("vessel_id") REFERENCES "vessels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_source_trip_id_fkey" FOREIGN KEY ("source_trip_id") REFERENCES "trips"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "predictions" ADD CONSTRAINT "predictions_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "schedules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
