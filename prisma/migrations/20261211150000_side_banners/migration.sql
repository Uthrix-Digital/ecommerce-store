-- CreateEnum
CREATE TYPE "SideBannerSide" AS ENUM ('LEFT', 'RIGHT');

-- CreateTable
CREATE TABLE "SideBanner" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "side" "SideBannerSide" NOT NULL,
    "image" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "link" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SideBanner_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SideBanner_side_isActive_position_idx" ON "SideBanner"("side", "isActive", "position");
