-- AlterTable
ALTER TABLE "CustomerNotification" ADD COLUMN     "businessOrderId" TEXT;

-- CreateIndex
CREATE INDEX "CustomerNotification_businessOrderId_idx" ON "CustomerNotification"("businessOrderId");

-- AddForeignKey
ALTER TABLE "CustomerNotification" ADD CONSTRAINT "CustomerNotification_businessOrderId_fkey" FOREIGN KEY ("businessOrderId") REFERENCES "BusinessOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
