-- Product categories move from a free-text Product.category column to their
-- own table. Every distinct existing name becomes a Category row (trimmed,
-- in alphabetical order), and each product is linked to its row. The old
-- column stays, nullable and unused by the new code, so the code that is live
-- while this runs keeps working; a later migration drops it.

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_isActive_position_idx" ON "Category"("isActive", "position");

-- One row per distinct category name. The slug is the name lower-cased with
-- runs of other characters turned into "-" (e.g. "Felt Toys" -> "felt-toys");
-- names that would share a slug get "-2", "-3"... Position follows the name.
INSERT INTO "Category" ("name", "slug", "position")
SELECT
    "name",
    CASE WHEN "dup" = 1 THEN "base" ELSE "base" || '-' || "dup" END,
    ("pos" - 1) * 10
FROM (
    SELECT
        "name",
        "base",
        ROW_NUMBER() OVER (PARTITION BY "base" ORDER BY "name") AS "dup",
        ROW_NUMBER() OVER (ORDER BY "name") AS "pos"
    FROM (
        SELECT DISTINCT
            BTRIM("category") AS "name",
            COALESCE(
                NULLIF(
                    BTRIM(REGEXP_REPLACE(LOWER(BTRIM("category")), '[^a-z0-9]+', '-', 'g'), '-'),
                    ''
                ),
                'category'
            ) AS "base"
        FROM "Product"
        WHERE "category" IS NOT NULL AND BTRIM("category") <> ''
    ) AS "names"
) AS "numbered";

-- Products with an empty category (the old form required 3+ characters, so
-- there should be none) go to "Uncategorised" rather than failing the
-- NOT NULL below.
INSERT INTO "Category" ("name", "slug", "position", "isActive")
SELECT 'Uncategorised', 'uncategorised', 9999, false
WHERE EXISTS (
    SELECT 1 FROM "Product"
    WHERE "category" IS NULL OR BTRIM("category") = ''
)
ON CONFLICT DO NOTHING;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "categoryId" UUID;

UPDATE "Product" p
SET "categoryId" = c."id"
FROM "Category" c
WHERE c."name" = COALESCE(NULLIF(BTRIM(p."category"), ''), 'Uncategorised');

ALTER TABLE "Product" ALTER COLUMN "categoryId" SET NOT NULL;

-- The legacy name column: kept for now, no longer required
ALTER TABLE "Product" ALTER COLUMN "category" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
