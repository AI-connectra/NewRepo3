CREATE TABLE "LabWorkspace" (
 "owner" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
 "project" TEXT NOT NULL, "revision" INTEGER NOT NULL DEFAULT 0,
 "state" JSONB NOT NULL, "updatedAt" TIMESTAMP(3) NOT NULL,
 PRIMARY KEY ("owner","project"));
CREATE TABLE "LabSubmission" (
 "id" TEXT PRIMARY KEY, "owner" TEXT NOT NULL, "project" TEXT NOT NULL,
 "section" TEXT NOT NULL, "draft" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "reviewer" TEXT, "feedback" TEXT, "approved" BOOLEAN NOT NULL DEFAULT FALSE,
 FOREIGN KEY ("owner","project") REFERENCES "LabWorkspace"("owner","project") ON DELETE CASCADE);
CREATE INDEX "LabSubmission_project_createdAt_idx" ON "LabSubmission"("project","createdAt");
ALTER TABLE "LabWorkspace" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LabSubmission" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "LabLesson" (
 "project" TEXT NOT NULL, "section" TEXT NOT NULL, "blocks" JSONB NOT NULL,
 "revision" INTEGER NOT NULL DEFAULT 1, "editor" TEXT NOT NULL,
 "updatedAt" TIMESTAMP(3) NOT NULL, PRIMARY KEY ("project","section"));
ALTER TABLE "LabLesson" ENABLE ROW LEVEL SECURITY;
