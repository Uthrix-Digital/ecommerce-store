-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "StockMovementReason" AS ENUM ('OPENING_BALANCE', 'PRODUCT_CREATED', 'ADJUSTMENT', 'ORDER_PAID', 'ORDER_CANCELLED');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "cancelledAt" TIMESTAMP(6),
ADD COLUMN     "status" "OrderStatus" NOT NULL DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "productId" UUID,
    "productName" TEXT NOT NULL,
    "delta" INTEGER NOT NULL,
    "stockAfter" INTEGER NOT NULL,
    "reason" "StockMovementReason" NOT NULL,
    "orderId" UUID,
    "userId" UUID,
    "note" TEXT,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StockMovement_productId_createdAt_idx" ON "StockMovement"("productId", "createdAt");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill: existing orders get the status their flags describe. Code that
-- is live while this runs still writes only isPaid/isDelivered; the
-- follow-up migration that drops those columns re-runs this sync first.
UPDATE "Order" SET "status" = 'DELIVERED' WHERE "isDelivered" = true;
UPDATE "Order" SET "status" = 'PAID' WHERE "isPaid" = true AND "isDelivered" = false;

-- Backfill: start every product's ledger at its current stock, so the sum of
-- a product's movements always equals Product.stock.
INSERT INTO "StockMovement" ("productId", "productName", "delta", "stockAfter", "reason", "note")
SELECT "id", "name", "stock", "stock", 'OPENING_BALANCE', 'Stock when the ledger started'
FROM "Product";
