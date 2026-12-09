ALTER TABLE "Subscription" DROP CONSTRAINT "Subscription_pkey";
ALTER TABLE "Subscription" ADD COLUMN "id" TEXT;
ALTER TABLE "Subscription" ADD COLUMN "projectId" TEXT;
UPDATE "Subscription" SET "id" = gen_random_uuid()::text WHERE "id" IS NULL;
ALTER TABLE "Subscription" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id");
CREATE INDEX "Subscription_userId_projectId_status_idx" ON "Subscription"("userId", "projectId", "status");
