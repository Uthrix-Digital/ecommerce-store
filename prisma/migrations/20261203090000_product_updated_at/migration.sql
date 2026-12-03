-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "updatedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Existing products: last change unknown, so start from when they were added
-- (the sitemap's lastmod should not claim every product changed today)
UPDATE "Product" SET "updatedAt" = "createdAt";
