-- CreateEnum
CREATE TYPE "TestimonialStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "Testimonial" (
    "id" TEXT NOT NULL,
    "status" "TestimonialStatus" NOT NULL DEFAULT 'PENDING',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "rating" INTEGER NOT NULL DEFAULT 5,
    "nameAz" TEXT NOT NULL,
    "nameEn" TEXT,
    "nameRu" TEXT,
    "companyAz" TEXT,
    "companyEn" TEXT,
    "companyRu" TEXT,
    "positionAz" TEXT,
    "positionEn" TEXT,
    "positionRu" TEXT,
    "textAz" TEXT NOT NULL,
    "textEn" TEXT,
    "textRu" TEXT,
    "email" TEXT,
    "avatarUrl" TEXT,
    "logoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMP(3),
    "approvedBy" TEXT,

    CONSTRAINT "Testimonial_pkey" PRIMARY KEY ("id")
);
