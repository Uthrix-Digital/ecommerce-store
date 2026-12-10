-- Orders entered by an admin for customers who ordered on WhatsApp,
-- Instagram, Messenger or in person. Additive and nullable, so the code that
-- is live while this runs keeps working. Deleting a user now keeps their
-- orders (userId set null) instead of deleting them.

-- CreateEnum
CREATE TYPE "OrderSource" AS ENUM ('WEBSITE', 'WHATSAPP', 'INSTAGRAM', 'MESSENGER', 'FACEBOOK', 'WALK_IN', 'OTHER');

-- CreateEnum
CREATE TYPE "DeliveryMethod" AS ENUM ('OWN_DELIVERY', 'COURIER_COD', 'COURIER', 'PICKUP');

-- CreateEnum
CREATE TYPE "FulfilmentStage" AS ENUM ('NEW', 'IN_PRODUCTION', 'READY', 'SHIPPED', 'AWAITING_PICKUP', 'FAILED_DELIVERY');

-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_userId_fkey";

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "advancePaid" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "deliveryMethod" "DeliveryMethod",
ADD COLUMN     "enteredById" UUID,
ADD COLUMN     "fulfilment" "FulfilmentStage" NOT NULL DEFAULT 'NEW',
ADD COLUMN     "invoiceNumber" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "source" "OrderSource" NOT NULL DEFAULT 'WEBSITE',
ALTER COLUMN "userId" DROP NOT NULL;

-- AlterTable
-- Lines get their own id so an order can hold the same product twice (in
-- different sizes or colours); existing lines get one from the default.
ALTER TABLE "OrderItem" DROP CONSTRAINT "orderitems_orderId_productId_pk",
ADD COLUMN     "color" TEXT,
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
ADD COLUMN     "size" TEXT,
ADD CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE UNIQUE INDEX "Order_invoiceNumber_key" ON "Order"("invoiceNumber");

-- CreateIndex
CREATE INDEX "Order_source_idx" ON "Order"("source");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_userId_idx" ON "Order"("userId");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "OrderItem_productId_idx" ON "OrderItem"("productId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_enteredById_fkey" FOREIGN KEY ("enteredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

