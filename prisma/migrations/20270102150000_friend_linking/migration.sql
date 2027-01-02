ALTER TABLE "Friend" ADD COLUMN "inviteToken" TEXT, ADD COLUMN "linkedUserId" TEXT;

UPDATE "Friend" SET "inviteToken" = replace(gen_random_uuid()::text, '-', '');

ALTER TABLE "Friend" ALTER COLUMN "inviteToken" SET NOT NULL;

CREATE UNIQUE INDEX "Friend_inviteToken_key" ON "Friend"("inviteToken");

CREATE UNIQUE INDEX "Friend_userId_linkedUserId_key" ON "Friend"("userId", "linkedUserId");

ALTER TABLE "Friend" ADD CONSTRAINT "Friend_linkedUserId_fkey" FOREIGN KEY ("linkedUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
