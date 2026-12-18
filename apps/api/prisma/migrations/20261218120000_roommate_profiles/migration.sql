-- CreateEnum
CREATE TYPE "GuestsFrequency" AS ENUM ('RARELY', 'SOMETIMES', 'OFTEN');

-- CreateEnum
CREATE TYPE "Schedule" AS ENUM ('EARLY', 'FLEXIBLE', 'LATE');

-- CreateTable
CREATE TABLE "roommate_profiles" (
    "user_id" UUID NOT NULL,
    "bio" TEXT,
    "city" TEXT NOT NULL,
    "state" CHAR(2) NOT NULL,
    "budget_max_cents" INTEGER NOT NULL,
    "move_in_from" DATE NOT NULL,
    "campus" TEXT,
    "location" geography(Point, 4326),
    "cleanliness" SMALLINT NOT NULL,
    "noise_tolerance" SMALLINT NOT NULL,
    "guests_frequency" "GuestsFrequency" NOT NULL,
    "schedule" "Schedule" NOT NULL,
    "smoker" BOOLEAN NOT NULL,
    "has_pets" BOOLEAN NOT NULL,
    "accepts_pets" BOOLEAN NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roommate_profiles_pkey" PRIMARY KEY ("user_id")
);

-- CreateIndex
CREATE INDEX "roommate_profiles_city_idx" ON "roommate_profiles"("city");

-- CreateIndex
CREATE INDEX "roommate_profiles_location_gist_idx" ON "roommate_profiles" USING GIST ("location");

-- AddForeignKey
ALTER TABLE "roommate_profiles" ADD CONSTRAINT "roommate_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE "roommate_profiles" ADD CONSTRAINT "roommate_profiles_budget_positive" CHECK ("budget_max_cents" > 0);
ALTER TABLE "roommate_profiles" ADD CONSTRAINT "roommate_profiles_cleanliness_range" CHECK ("cleanliness" BETWEEN 1 AND 5);
ALTER TABLE "roommate_profiles" ADD CONSTRAINT "roommate_profiles_noise_tolerance_range" CHECK ("noise_tolerance" BETWEEN 1 AND 5);
