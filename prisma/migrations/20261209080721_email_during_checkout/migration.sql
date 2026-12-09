-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "customerEmail" TEXT,
ALTER COLUMN "customerPhone" DROP NOT NULL;
