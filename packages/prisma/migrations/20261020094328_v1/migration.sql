-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "cannedShortcuts" JSONB,
ADD COLUMN     "customStatuses" JSONB,
ADD COLUMN     "customTags" JSONB;

-- AlterTable
ALTER TABLE "InstagramUserProfile" ADD COLUMN     "status" TEXT;
