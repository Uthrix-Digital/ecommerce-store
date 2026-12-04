-- AlterTable: additive and defaulted, so the code that is live keeps working
ALTER TABLE "Order" ADD COLUMN     "paymentSlip" TEXT,
ADD COLUMN     "slipSentOnWhatsApp" BOOLEAN NOT NULL DEFAULT false;
