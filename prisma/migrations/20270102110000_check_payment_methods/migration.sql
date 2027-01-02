ALTER TABLE "Check" ADD COLUMN "paymentMethods" JSONB NOT NULL DEFAULT '[]';

UPDATE "Check"
SET "paymentMethods" = jsonb_build_array(jsonb_build_object('kind', 'venmo', 'handle', "venmoHandle"))
WHERE "venmoHandle" IS NOT NULL;
