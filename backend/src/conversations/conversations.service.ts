import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { WorkspaceAccessService } from "../workspaces/workspace-access.service";
import { UpdateConversationDto } from "./dto/update-conversation.dto";

@Injectable()
export class ConversationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workspaces: WorkspaceAccessService,
  ) {}

  private async assertWorkspace(userId: string, workspaceId: string) {
    if (!workspaceId) throw new BadRequestException("x-workspace-id header is required");
    await this.workspaces.assertMember(userId, workspaceId);
  }

  async list(userId: string, workspaceId: string, filters: { search?: string; status?: string }) {
    await this.assertWorkspace(userId, workspaceId);
    const status = filters.status === "resolved" ? "RESOLVED" : filters.status === "active" ? "OPEN" : undefined;
    const automationMode = filters.status === "bot" ? "BOT" : filters.status === "human" ? "HUMAN" : undefined;
    const search = filters.search?.trim();
    const conversations = await this.prisma.conversation.findMany({
      where: {
        workspaceId,
        ...(status ? { status } : {}),
        ...(automationMode ? { automationMode } : {}),
        ...(filters.status === "unassigned" ? { assignedToId: null } : {}),
        ...(search ? {
          contact: {
            is: {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { phone: { contains: search } },
              ],
            },
          },
        } : {}),
      },
      include: {
        contact: { select: { id: true, name: true, phone: true, notes: true, tags: true } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { text: true, status: true, createdAt: true },
        },
      },
      orderBy: [{ lastMessageAt: "desc" }, { updatedAt: "desc" }],
      take: 100,
    });
    return conversations.map((conversation) => ({
      id: conversation.id,
      contactId: conversation.contact?.id ?? "",
      contactName: conversation.contact?.name ?? "Unknown contact",
      phone: conversation.contact?.phone ?? undefined,
      contactPhone: conversation.contact?.phone ?? undefined,
      notes: conversation.contact?.notes ?? undefined,
      tags: conversation.contact?.tags ?? [],
      status: conversation.status === "RESOLVED" ? "resolved" : conversation.automationMode === "BOT" ? "bot" : "human",
      assignedTo: conversation.assignedToId ?? undefined,
      lastMessage: conversation.messages[0]?.text ?? "",
      lastMessageTime: conversation.messages[0]?.createdAt?.toISOString() ?? conversation.lastMessageAt?.toISOString(),
      unreadCount: 0,
    }));
  }

  async get(userId: string, workspaceId: string, conversationId: string) {
    await this.assertWorkspace(userId, workspaceId);
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, workspaceId },
      include: {
        contact: { select: { id: true, name: true, phone: true, notes: true, tags: true } },
      },
    });
    if (!conversation) throw new NotFoundException("Conversation was not found");
    return {
      id: conversation.id,
      contactId: conversation.contact?.id ?? "",
      contactName: conversation.contact?.name ?? "Unknown contact",
      phone: conversation.contact?.phone ?? undefined,
      contactPhone: conversation.contact?.phone ?? undefined,
      notes: conversation.contact?.notes ?? undefined,
      tags: conversation.contact?.tags ?? [],
      status: conversation.status === "RESOLVED" ? "resolved" : conversation.automationMode === "BOT" ? "bot" : "human",
      assignedTo: conversation.assignedToId ?? undefined,
    };
  }

  async update(userId: string, workspaceId: string, conversationId: string, input: UpdateConversationDto) {
    await this.assertWorkspace(userId, workspaceId);
    const existing = await this.prisma.conversation.findFirst({
      where: { id: conversationId, workspaceId },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException("Conversation was not found");

    if (input.assignedToId) {
      const member = await this.prisma.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId, userId: input.assignedToId } },
        select: { id: true },
      });
      if (!member) throw new BadRequestException("Assigned agent must belong to this workspace");
    }

    const data = {
      ...(input.assignedToId !== undefined ? { assignedToId: input.assignedToId || null } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.automationMode !== undefined ? { automationMode: input.automationMode } : {}),
    };
    if (!Object.keys(data).length) throw new BadRequestException("No conversation updates were provided");
    const updated = await this.prisma.conversation.update({ where: { id: conversationId }, data });
    return {
      id: updated.id,
      status: updated.status === "RESOLVED" ? "resolved" : updated.automationMode === "BOT" ? "bot" : "human",
      assignedTo: updated.assignedToId ?? undefined,
    };
  }
}
