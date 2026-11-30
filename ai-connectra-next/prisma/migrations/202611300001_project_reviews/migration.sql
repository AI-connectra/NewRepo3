CREATE TABLE "ProjectReview" (
  "projectId" TEXT NOT NULL REFERENCES "Project"("id") ON DELETE CASCADE,
  "revision" TEXT NOT NULL,
  "role" TEXT NOT NULL CHECK ("role" IN ('Technical','Academic')),
  "reviewerId" TEXT NOT NULL,
  "note" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("projectId","revision","role")
);
ALTER TABLE "ProjectReview" ENABLE ROW LEVEL SECURITY;
