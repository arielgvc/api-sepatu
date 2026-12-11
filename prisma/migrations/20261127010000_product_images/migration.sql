-- AlterTable
ALTER TABLE "products" ADD COLUMN     "image" BYTEA,
ADD COLUMN     "image_mime" VARCHAR(50),
ADD COLUMN     "image_updated_at" TIMESTAMP(6);
