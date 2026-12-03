-- DropIndex
DROP INDEX "NaturaOrder_id_key";

-- DropIndex
DROP INDEX "NaturaOrderItem_id_key";

-- DropIndex
DROP INDEX "NaturaPayment_id_key";

-- AlterTable
ALTER TABLE "NaturaOrder" ALTER COLUMN "totalInvoiced" DROP DEFAULT;
