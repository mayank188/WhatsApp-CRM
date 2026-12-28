import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { MessageDirection, MessageStatus } from "@prisma/client";
import { MediaService } from "../media/media.service";
import { PrismaService } from "../prisma/prisma.service";
import { WorkspaceAccessService } from "../workspaces/workspace-access.service";
import { CreateMessageDto } from "./dto/create-message.dto";

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workspaces: WorkspaceAccessService,
    private readonly media: MediaService,
  ) {}

  private async assertConversationAccess(userId: string, workspaceId: string, conversationId: string) {
    if (!workspaceId) throw new BadRequestException("x-workspace-id header is required");
    await this.workspaces.assertMember(userId, workspaceId);
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, workspaceId },
      select: { id: true },
    });
    if (!conversation) throw new NotFoundException("Conversation was not found");
  }

  async list(userId: string, workspaceId: string, conversationId: string) {
    await this.assertConversationAccess(userId, workspaceId, conversationId);
    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        conversationId: true,
        senderId: true,
        direction: true,
        status: true,
        text: true,
        metadata: true,
        createdAt: true,
      },
    });
  }

  async create(userId: string, workspaceId: string, conversationId: string, input: CreateMessageDto) {
    await this.assertConversationAccess(userId, workspaceId, conversationId);

    const text = input.text?.trim() ?? "";
    const mediaAssetIds = input.mediaAssetIds ?? [];
    if (!text && mediaAssetIds.length === 0) {
      throw new BadRequestException("A message must contain text or at least one attachment");
    }

    if (mediaAssetIds.length > 0) {
      const assets = await this.prisma.mediaAsset.findMany({
        where: { id: { in: mediaAssetIds }, workspaceId },
        select: { id: true },
      });
      if (assets.length !== mediaAssetIds.length) {
        throw new BadRequestException("One or more attachments do not belong to this workspace");
      }
      // Re-check the object in private storage immediately before associating it with a message.
      await Promise.all(mediaAssetIds.map((assetId) => this.media.completeUpload(userId, workspaceId, assetId)));
    }

    return this.prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          conversationId,
          senderId: userId,
          direction: MessageDirection.OUTBOUND,
          status: MessageStatus.QUEUED,
          text: text || null,
          metadata: mediaAssetIds.length ? { mediaAssetIds } : undefined,
        },
        select: {
          id: true,
          conversationId: true,
          senderId: true,
          direction: true,
          status: true,
          text: true,
          metadata: true,
          createdAt: true,
        },
      });
      await tx.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: message.createdAt },
      });
      return message;
    });
  }
}
