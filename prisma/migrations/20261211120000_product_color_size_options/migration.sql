-- Colour, size and size chart options on products. Additive only: every
-- existing product gets the switches off and empty lists, so it sells exactly
-- as before, and the code that is live while this runs ignores the columns.
-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "colors" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "hasColors" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "hasSizeChart" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "hasSizes" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sizeChart" TEXT,
ADD COLUMN     "sizes" TEXT[] DEFAULT ARRAY[]::TEXT[];

