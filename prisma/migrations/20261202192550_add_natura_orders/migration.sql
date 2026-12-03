/*
  Warnings:

  - A unique constraint covering the columns `[naturaCode]` on the table `Product` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "NaturaOrderStatus" AS ENUM ('PENDING', 'RECEIVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "Method" AS ENUM ('CASH', 'TRANSFER', 'DEBIT_CARD', 'CREDIT_CARD', 'OTHER');

-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_categoryId_fkey";

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "costPrice" INTEGER,
ADD COLUMN     "isComplete" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "naturaCode" TEXT,
ALTER COLUMN "description" DROP NOT NULL,
ALTER COLUMN "price" DROP NOT NULL,
ALTER COLUMN "categoryId" DROP NOT NULL,
ALTER COLUMN "image" DROP NOT NULL,
ALTER COLUMN "slug" DROP NOT NULL,
ALTER COLUMN "isActive" SET DEFAULT false;

-- AlterTable
ALTER TABLE "SaleItem" ADD COLUMN     "unitCost" INTEGER;

-- CreateTable
CREATE TABLE "NaturaOrder" (
    "id" SERIAL NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "orderDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invoiceNumber" TEXT,
    "cycle" TEXT NOT NULL,
    "totalInvoiced" INTEGER NOT NULL DEFAULT 0,
    "receiptStatus" "NaturaOrderStatus" NOT NULL DEFAULT 'PENDING',

    CONSTRAINT "NaturaOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NaturaOrderItem" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitCost" INTEGER NOT NULL,
    "isGift" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "NaturaOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NaturaPayment" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,
    "paymentDate" TIMESTAMP(3) NOT NULL,
    "method" "Method" NOT NULL DEFAULT 'TRANSFER',
    "installments" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "NaturaPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NaturaOrder_id_key" ON "NaturaOrder"("id");

-- CreateIndex
CREATE UNIQUE INDEX "NaturaOrder_orderNumber_key" ON "NaturaOrder"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "NaturaOrder_invoiceNumber_key" ON "NaturaOrder"("invoiceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "NaturaOrderItem_id_key" ON "NaturaOrderItem"("id");

-- CreateIndex
CREATE UNIQUE INDEX "NaturaOrderItem_orderId_productId_key" ON "NaturaOrderItem"("orderId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "NaturaPayment_id_key" ON "NaturaPayment"("id");

-- CreateIndex
CREATE UNIQUE INDEX "Product_naturaCode_key" ON "Product"("naturaCode");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NaturaOrderItem" ADD CONSTRAINT "NaturaOrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NaturaOrderItem" ADD CONSTRAINT "NaturaOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "NaturaOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NaturaPayment" ADD CONSTRAINT "NaturaPayment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "NaturaOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
