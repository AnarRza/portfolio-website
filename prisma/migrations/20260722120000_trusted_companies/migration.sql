
-- CreateEnum
CREATE TYPE "TrustedDisplayMode" AS ENUM ('MARQUEE', 'GRID');

-- CreateEnum
CREATE TYPE "TrustedMarqueeDirection" AS ENUM ('LEFT', 'RIGHT');

-- CreateTable
CREATE TABLE "TrustedCompany" (
    "id" TEXT NOT NULL,
    "nameAz" TEXT NOT NULL,
    "nameEn" TEXT,
    "nameRu" TEXT,
    "altTextAz" TEXT,
    "altTextEn" TEXT,
    "altTextRu" TEXT,
    "logoLight" TEXT NOT NULL,
    "logoDark" TEXT,
    "websiteUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrustedCompany_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrustedSectionSettings" (
    "id" TEXT NOT NULL DEFAULT 'trusted_section',
    "titleAz" TEXT NOT NULL DEFAULT '',
    "titleEn" TEXT,
    "titleRu" TEXT,
    "subtitleAz" TEXT,
    "subtitleEn" TEXT,
    "subtitleRu" TEXT,
    "isSectionVisible" BOOLEAN NOT NULL DEFAULT true,
    "displayMode" "TrustedDisplayMode" NOT NULL DEFAULT 'MARQUEE',
    "marqueeSpeed" INTEGER NOT NULL DEFAULT 30,
    "marqueeDirection" "TrustedMarqueeDirection" NOT NULL DEFAULT 'LEFT',
    "pauseOnHover" BOOLEAN NOT NULL DEFAULT true,
    "grayscale" BOOLEAN NOT NULL DEFAULT true,
    "logosPerRowDesktop" INTEGER NOT NULL DEFAULT 6,
    "logosPerRowTablet" INTEGER NOT NULL DEFAULT 4,
    "logosPerRowMobile" INTEGER NOT NULL DEFAULT 2,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrustedSectionSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TrustedCompany_isActive_sortOrder_idx" ON "TrustedCompany"("isActive", "sortOrder");
