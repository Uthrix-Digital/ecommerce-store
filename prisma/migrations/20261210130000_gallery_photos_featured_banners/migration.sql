-- CreateEnum
CREATE TYPE "FeaturedBannerLayout" AS ENUM ('CLOUD', 'TEXT_RIGHT');

-- CreateTable
CREATE TABLE "GalleryPhoto" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "image" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "link" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GalleryPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeaturedBanner" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT NOT NULL,
    "layout" "FeaturedBannerLayout" NOT NULL DEFAULT 'TEXT_RIGHT',
    "buttonLabel" TEXT,
    "link" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FeaturedBanner_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GalleryPhoto_isActive_position_idx" ON "GalleryPhoto"("isActive", "position");

-- CreateIndex
CREATE INDEX "FeaturedBanner_isActive_position_idx" ON "FeaturedBanner"("isActive", "position");
