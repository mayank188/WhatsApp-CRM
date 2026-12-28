CREATE TYPE "ConversationAutomationMode" AS ENUM ('HUMAN', 'BOT');

ALTER TABLE "Conversation"
  ADD COLUMN "assignedToId" TEXT,
  ADD COLUMN "automationMode" "ConversationAutomationMode" NOT NULL DEFAULT 'HUMAN';

CREATE INDEX "Conversation_workspaceId_assignedToId_idx" ON "Conversation"("workspaceId", "assignedToId");
