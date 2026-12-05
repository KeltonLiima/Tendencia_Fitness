ALTER TABLE "orders"
  ADD COLUMN "payment_method" TEXT NOT NULL DEFAULT 'PIX',
  ADD COLUMN "fulfillment_method" TEXT NOT NULL DEFAULT 'UBER_MOTO',
  ADD COLUMN "destination_address" TEXT NOT NULL DEFAULT '';
