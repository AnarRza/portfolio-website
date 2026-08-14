-- AlterTable
ALTER TABLE "TrustedSectionSettings"
  ADD COLUMN "showCount" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "minCountForCount" INTEGER NOT NULL DEFAULT 10;
