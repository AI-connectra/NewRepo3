CREATE TABLE "Project" ("id" TEXT PRIMARY KEY,"discipline" TEXT NOT NULL,"position" INTEGER NOT NULL,"data" JSONB NOT NULL,"published" BOOLEAN NOT NULL DEFAULT true,"updatedAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "Project_discipline_position_idx" ON "Project"("discipline","position");
CREATE TABLE "AiUsage" ("id" TEXT PRIMARY KEY,"count" INTEGER NOT NULL DEFAULT 0);
ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AiUsage" ENABLE ROW LEVEL SECURITY;
