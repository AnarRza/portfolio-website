-- CreateEnum
CREATE TYPE "TrustedHeadingPosition" AS ENUM ('SIDE', 'TOP');

-- CreateEnum
CREATE TYPE "TrustedContainerStyle" AS ENUM ('PLAIN', 'BAND');

-- AlterTable
ALTER TABLE "TrustedSectionSettings"
  ADD COLUMN "headingPositionDesktop" "TrustedHeadingPosition" NOT NULL DEFAULT 'SIDE',
  ADD COLUMN "containerStyleDesktop" "TrustedContainerStyle" NOT NULL DEFAULT 'PLAIN',
  ADD COLUMN "containerStyleMobile" "TrustedContainerStyle" NOT NULL DEFAULT 'BAND';
