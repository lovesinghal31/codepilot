-- CreateEnum
CREATE TYPE "ConversationRole" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM');

-- CreateEnum
CREATE TYPE "ConversationStatus" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateTable
CREATE TABLE "repository_conversations" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT,
    "status" "ConversationStatus" NOT NULL DEFAULT 'ACTIVE',
    "summary" TEXT,
    "lastMessageAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "repository_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repository_conversation_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" "ConversationRole" NOT NULL,
    "content" TEXT NOT NULL,
    "sources" JSONB,
    "retrievalConfidence" DOUBLE PRECISION,
    "model" TEXT,
    "promptTokens" INTEGER,
    "completionTokens" INTEGER,
    "totalTokens" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "repository_conversation_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "repository_conversations_repositoryId_idx" ON "repository_conversations"("repositoryId");

-- CreateIndex
CREATE INDEX "repository_conversations_userId_idx" ON "repository_conversations"("userId");

-- CreateIndex
CREATE INDEX "repository_conversations_lastMessageAt_idx" ON "repository_conversations"("lastMessageAt");

-- CreateIndex
CREATE INDEX "repository_conversations_status_idx" ON "repository_conversations"("status");

-- CreateIndex
CREATE INDEX "repository_conversation_messages_conversationId_idx" ON "repository_conversation_messages"("conversationId");

-- CreateIndex
CREATE INDEX "repository_conversation_messages_conversationId_createdAt_idx" ON "repository_conversation_messages"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "repository_conversation_messages_role_idx" ON "repository_conversation_messages"("role");

-- AddForeignKey
ALTER TABLE "repository_conversations" ADD CONSTRAINT "repository_conversations_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repository_conversations" ADD CONSTRAINT "repository_conversations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repository_conversation_messages" ADD CONSTRAINT "repository_conversation_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "repository_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
