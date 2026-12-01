-- CreateEnum
CREATE TYPE "FulfillmentType" AS ENUM ('DINE_IN', 'PICKUP');

-- AlterTable
ALTER TABLE "BusinessInfo" ADD COLUMN     "allowDineIn" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "allowPickup" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "BusinessOrder" ADD COLUMN     "fulfillmentType" "FulfillmentType" NOT NULL DEFAULT 'PICKUP';
