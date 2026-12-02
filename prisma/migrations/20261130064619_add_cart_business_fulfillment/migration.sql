/*
  Warnings:

  - You are about to drop the column `cartItemId` on the `CartBusiness` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `CartBusiness` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "CartBusiness" DROP CONSTRAINT "CartBusiness_cartItemId_fkey";

-- AlterTable
ALTER TABLE "CartBusiness" DROP COLUMN "cartItemId",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
