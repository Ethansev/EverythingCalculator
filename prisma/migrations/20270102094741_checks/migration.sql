-- CreateTable
CREATE TABLE "Check" (
    "id" TEXT NOT NULL,
    "editToken" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "venmoHandle" TEXT,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Check_pkey" PRIMARY KEY ("id")
);
