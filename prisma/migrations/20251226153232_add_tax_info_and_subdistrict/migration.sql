-- AlterTable
ALTER TABLE "user_addresses" ADD COLUMN     "sub_district" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "branch" TEXT,
ADD COLUMN     "company_name" TEXT,
ADD COLUMN     "tax_type" TEXT;
