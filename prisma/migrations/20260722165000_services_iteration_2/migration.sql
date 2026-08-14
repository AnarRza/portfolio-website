-- AlterTable
ALTER TABLE "Service" ADD COLUMN "bulletsAz" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "bulletsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "bulletsRu" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "categoryAz" TEXT,
ADD COLUMN "categoryEn" TEXT,
ADD COLUMN "categoryRu" TEXT,
ADD COLUMN "emphasis" TEXT NOT NULL DEFAULT 'standard';

-- AlterTable
ALTER TABLE "ServicesSectionSettings" ADD COLUMN "showBullets" BOOLEAN NOT NULL DEFAULT true;
