-- CRM fields on ContactSubmission
ALTER TABLE "ContactSubmission" ADD COLUMN IF NOT EXISTS "priority" TEXT NOT NULL DEFAULT 'medium';
ALTER TABLE "ContactSubmission" ADD COLUMN IF NOT EXISTS "adminNote" TEXT;
ALTER TABLE "ContactSubmission" ADD COLUMN IF NOT EXISTS "repliedAt" TIMESTAMP(3);
ALTER TABLE "ContactSubmission" ADD COLUMN IF NOT EXISTS "archivedAt" TIMESTAMP(3);

CREATE TYPE "SubmissionStatus_new" AS ENUM ('NEW', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM');

ALTER TABLE "ContactSubmission" ADD COLUMN "status_new" "SubmissionStatus_new";

UPDATE "ContactSubmission" SET "status_new" = CASE "status"::text
  WHEN 'NEW' THEN 'NEW'::"SubmissionStatus_new"
  WHEN 'CONTACTED' THEN 'READ'::"SubmissionStatus_new"
  WHEN 'QUALIFIED' THEN 'REPLIED'::"SubmissionStatus_new"
  WHEN 'CLOSED' THEN 'ARCHIVED'::"SubmissionStatus_new"
  WHEN 'SPAM' THEN 'SPAM'::"SubmissionStatus_new"
  ELSE 'NEW'::"SubmissionStatus_new"
END;

ALTER TABLE "ContactSubmission" DROP COLUMN "status";
DROP TYPE "SubmissionStatus";

ALTER TYPE "SubmissionStatus_new" RENAME TO "SubmissionStatus";

ALTER TABLE "ContactSubmission" RENAME COLUMN "status_new" TO "status";

ALTER TABLE "ContactSubmission" ALTER COLUMN "status" SET DEFAULT 'NEW'::"SubmissionStatus";
ALTER TABLE "ContactSubmission" ALTER COLUMN "status" SET NOT NULL;
