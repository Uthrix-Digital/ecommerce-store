-- AlterTable: new columns with defaults only, so the code that is live keeps working
ALTER TABLE "Review" ADD COLUMN     "displayName" TEXT,
ADD COLUMN     "featuredPosition" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "featuredQuote" TEXT,
ADD COLUMN     "isFeatured" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Review_isFeatured_featuredPosition_idx" ON "Review"("isFeatured", "featuredPosition");
