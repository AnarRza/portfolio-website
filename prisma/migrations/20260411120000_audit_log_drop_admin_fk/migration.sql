-- Drop FK: session `adminId` is env username (e.g. "admin"), not AdminUser.cuid — inserts were failing silently.
ALTER TABLE "AuditLog" DROP CONSTRAINT IF EXISTS "AuditLog_adminId_fkey";
