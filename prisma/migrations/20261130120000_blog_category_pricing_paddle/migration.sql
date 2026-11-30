-- Additive only: no existing data is changed or removed.
ALTER TABLE "BlogPost" ADD COLUMN "category" TEXT NOT NULL DEFAULT 'Career Advice';
ALTER TABLE "PricingPackage" ADD COLUMN "paddlePriceId" TEXT;
