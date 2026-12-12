-- A-04: simpan konteks tambahan pada jejak audit tanpa mengubah kolom lama.
ALTER TABLE "audit_logs" ADD COLUMN "metadata" JSONB;

-- A-06: tolak nilai nominal, volume, kapasitas, dan prediksi yang tidak masuk akal.
-- Batas ini melengkapi validasi Zod di aplikasi agar data tetap konsisten saat
-- ditulis langsung ke database atau melalui seed/import.

ALTER TABLE "expenses"
ADD CONSTRAINT "expenses_amount_non_negative" CHECK ("amount" >= 0),
ADD CONSTRAINT "expenses_liters_positive" CHECK ("liters" IS NULL OR "liters" > 0);

ALTER TABLE "revenues"
ADD CONSTRAINT "revenues_amount_non_negative" CHECK ("amount" >= 0);

ALTER TABLE "maintenance_records"
ADD CONSTRAINT "maintenance_records_cost_non_negative" CHECK ("cost" >= 0);

ALTER TABLE "vessels"
ADD CONSTRAINT "vessels_capacity_positive" CHECK ("capacity" > 0);

ALTER TABLE "routes"
ADD CONSTRAINT "routes_fare_non_negative" CHECK ("fare" IS NULL OR "fare" >= 0);

ALTER TABLE "trips"
ADD CONSTRAINT "trips_passenger_count_non_negative"
CHECK ("passenger_count" IS NULL OR "passenger_count" >= 0);

ALTER TABLE "schedules"
ADD CONSTRAINT "schedules_voyage_number_positive" CHECK ("voyage_number" > 0);

ALTER TABLE "voyages"
ADD CONSTRAINT "voyages_voyage_number_positive" CHECK ("voyage_number" > 0);

ALTER TABLE "predictions"
ADD CONSTRAINT "predictions_passengers_non_negative"
CHECK ("predicted_passengers" >= 0),
ADD CONSTRAINT "predictions_fuel_non_negative"
CHECK ("predicted_fuel_liters" >= 0);
