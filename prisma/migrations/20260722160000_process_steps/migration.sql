-- CreateEnum
CREATE TYPE "ProcessLayoutMode" AS ENUM ('TIMELINE', 'STEPPER');

-- CreateTable
CREATE TABLE "ProcessStep" (
    "id" TEXT NOT NULL,
    "titleAz" TEXT NOT NULL,
    "titleEn" TEXT,
    "titleRu" TEXT,
    "descriptionAz" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionRu" TEXT,
    "iconKey" TEXT NOT NULL,
    "durationAz" TEXT,
    "durationEn" TEXT,
    "durationRu" TEXT,
    "deliverableAz" TEXT,
    "deliverableEn" TEXT,
    "deliverableRu" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcessStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcessSectionSettings" (
    "id" TEXT NOT NULL DEFAULT 'process_section',
    "eyebrowAz" TEXT NOT NULL DEFAULT 'PROSES',
    "eyebrowEn" TEXT,
    "eyebrowRu" TEXT,
    "headingAz" TEXT NOT NULL DEFAULT 'Necə işləyirəm?',
    "headingEn" TEXT,
    "headingRu" TEXT,
    "subheadingAz" TEXT,
    "subheadingEn" TEXT,
    "subheadingRu" TEXT,
    "isSectionVisible" BOOLEAN NOT NULL DEFAULT true,
    "layoutMode" "ProcessLayoutMode" NOT NULL DEFAULT 'TIMELINE',
    "showConnector" BOOLEAN NOT NULL DEFAULT true,
    "showStepNumbers" BOOLEAN NOT NULL DEFAULT true,
    "showDuration" BOOLEAN NOT NULL DEFAULT false,
    "showDeliverable" BOOLEAN NOT NULL DEFAULT false,
    "columnsDesktop" INTEGER NOT NULL DEFAULT 3,
    "ctaLabelAz" TEXT,
    "ctaLabelEn" TEXT,
    "ctaLabelRu" TEXT,
    "ctaUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcessSectionSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProcessStep_isActive_order_idx" ON "ProcessStep"("isActive", "order");
