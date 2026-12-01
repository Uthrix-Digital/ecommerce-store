-- Step 2 of the order status change. Deploy only after the code that writes
-- "status" (20261201171634_order_status_and_stock_ledger) is live: the code
-- before it still reads these columns.

-- Re-sync status from the flags first: orders the old code marked paid or
-- delivered while the previous deploy was rolling out only changed the flags.
UPDATE "Order" SET "status" = 'DELIVERED'
WHERE "isDelivered" = true AND "status" IN ('PENDING', 'PAID');

UPDATE "Order" SET "status" = 'PAID'
WHERE "isPaid" = true AND "isDelivered" = false AND "status" = 'PENDING';

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "isDelivered",
DROP COLUMN "isPaid";
