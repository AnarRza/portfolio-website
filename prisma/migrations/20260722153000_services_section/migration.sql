-- CreateTable
CREATE TABLE "Service" (
    "id" TEXT NOT NULL,
    "titleAz" TEXT NOT NULL,
    "titleEn" TEXT,
    "titleRu" TEXT,
    "descriptionAz" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionRu" TEXT,
    "iconKey" TEXT NOT NULL,
    "iconAccent" TEXT NOT NULL DEFAULT 'neutral',
    "badgeLabelAz" TEXT,
    "badgeLabelEn" TEXT,
    "badgeLabelRu" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "metricValue" TEXT,
    "metricLabelAz" TEXT,
    "metricLabelEn" TEXT,
    "metricLabelRu" TEXT,
    "linkUrl" TEXT,
    "linkLabelAz" TEXT,
    "linkLabelEn" TEXT,
    "linkLabelRu" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServicesSectionSettings" (
    "id" TEXT NOT NULL DEFAULT 'services_section',
    "eyebrowAz" TEXT NOT NULL DEFAULT 'XİDMƏTLƏR',
    "eyebrowEn" TEXT,
    "eyebrowRu" TEXT,
    "headingAz" TEXT NOT NULL DEFAULT 'Nə edə bilərəm?',
    "headingEn" TEXT,
    "headingRu" TEXT,
    "subheadingAz" TEXT,
    "subheadingEn" TEXT,
    "subheadingRu" TEXT,
    "isSectionVisible" BOOLEAN NOT NULL DEFAULT true,
    "columnsDesktop" INTEGER NOT NULL DEFAULT 3,
    "columnsTablet" INTEGER NOT NULL DEFAULT 2,
    "cardStyle" TEXT NOT NULL DEFAULT 'bordered',
    "showBadges" BOOLEAN NOT NULL DEFAULT true,
    "featuredEnabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServicesSectionSettings_pkey" PRIMARY KEY ("id")
);

-- Partial Unique Index for isFeatured
CREATE UNIQUE INDEX "Service_isFeatured_key" ON "Service"("isFeatured") WHERE "isFeatured" = true;
