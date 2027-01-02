ALTER TABLE "Friend" ADD COLUMN "textConsentAt" TIMESTAMP(3);

CREATE TABLE "CheckText" (
    "id" TEXT NOT NULL,
    "checkId" TEXT NOT NULL,
    "friendId" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CheckText_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CheckText_checkId_friendId_key" ON "CheckText"("checkId", "friendId");

ALTER TABLE "CheckText" ADD CONSTRAINT "CheckText_friendId_fkey" FOREIGN KEY ("friendId") REFERENCES "Friend"("id") ON DELETE CASCADE ON UPDATE CASCADE;
