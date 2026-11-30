-- CreateTable
CREATE TABLE "CartBusiness" (
    "id" TEXT NOT NULL,
    "cartId" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "fulfillmentType" "FulfillmentType" NOT NULL,
    "cartItemId" TEXT,

    CONSTRAINT "CartBusiness_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CartBusiness_businessId_idx" ON "CartBusiness"("businessId");

-- CreateIndex
CREATE UNIQUE INDEX "CartBusiness_cartId_businessId_key" ON "CartBusiness"("cartId", "businessId");

-- AddForeignKey
ALTER TABLE "CartBusiness" ADD CONSTRAINT "CartBusiness_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartBusiness" ADD CONSTRAINT "CartBusiness_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "BusinessInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartBusiness" ADD CONSTRAINT "CartBusiness_cartItemId_fkey" FOREIGN KEY ("cartItemId") REFERENCES "CartItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
