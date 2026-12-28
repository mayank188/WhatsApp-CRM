ALTER TABLE "Contact"
  ADD COLUMN "source" TEXT NOT NULL DEFAULT 'Manual',
  ADD COLUMN "stage" TEXT NOT NULL DEFAULT 'new',
  ADD COLUMN "assignedTo" TEXT,
  ADD COLUMN "customFields" JSONB,
  ADD COLUMN "followUpDate" TIMESTAMP(3),
  ADD COLUMN "avatar" TEXT;

CREATE INDEX "Contact_workspaceId_stage_idx" ON "Contact"("workspaceId", "stage");
CREATE INDEX "Contact_workspaceId_email_idx" ON "Contact"("workspaceId", "email");
