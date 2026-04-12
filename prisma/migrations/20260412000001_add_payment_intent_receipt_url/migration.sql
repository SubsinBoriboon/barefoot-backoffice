-- AlterTable
ALTER TABLE "payment_transactions"
  ADD COLUMN IF NOT EXISTS "payment_intent_id" VARCHAR,
  ADD COLUMN IF NOT EXISTS "receipt_url" VARCHAR;
