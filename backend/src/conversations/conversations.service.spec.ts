import { BadRequestException, NotFoundException } from "@nestjs/common";
import { ConversationsService } from "./conversations.service";

describe("ConversationsService", () => {
  const prisma = {
    conversation: { findMany: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    workspaceMember: { findUnique: jest.fn() },
  };
  const workspaces = { assertMember: jest.fn() };
  let service: ConversationsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ConversationsService(prisma as any, workspaces as any);
  });

  it("requires a workspace id", async () => {
    await expect(service.list("user-1", "", {})).rejects.toBeInstanceOf(BadRequestException);
  });

  it("lists only conversations in the requested workspace and maps the latest message", async () => {
    prisma.conversation.findMany.mockResolvedValue([{
      id: "conversation-1",
      status: "OPEN",
      lastMessageAt: new Date("2026-12-28T12:00:00Z"),
      contact: { id: "contact-1", name: "Asha", phone: "123", notes: null, tags: [] },
      messages: [{ text: "Hello", status: "QUEUED", createdAt: new Date("2026-12-28T12:00:00Z") }],
    }]);
    const result = await service.list("user-1", "workspace-1", {});
    expect(prisma.conversation.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { workspaceId: "workspace-1" },
    }));
    expect(result[0]).toMatchObject({ id: "conversation-1", contactName: "Asha", lastMessage: "Hello", status: "active" });
  });

  it("persists assignment only to a workspace member", async () => {
    prisma.conversation.findFirst.mockResolvedValue({ id: "conversation-1" });
    prisma.workspaceMember.findUnique.mockResolvedValue({ id: "membership-1" });
    prisma.conversation.update.mockResolvedValue({ id: "conversation-1", status: "OPEN", automationMode: "HUMAN", assignedToId: "agent-1" });
    const result = await service.update("owner-1", "workspace-1", "conversation-1", { assignedToId: "agent-1" });
    expect(prisma.workspaceMember.findUnique).toHaveBeenCalledWith({
      where: { workspaceId_userId: { workspaceId: "workspace-1", userId: "agent-1" } },
      select: { id: true },
    });
    expect(result).toMatchObject({ id: "conversation-1", assignedTo: "agent-1" });
  });

  it("rejects assignment to a user outside the workspace", async () => {
    prisma.conversation.findFirst.mockResolvedValue({ id: "conversation-1" });
    prisma.workspaceMember.findUnique.mockResolvedValue(null);
    await expect(service.update("owner-1", "workspace-1", "conversation-1", { assignedToId: "outsider" })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.conversation.update).not.toHaveBeenCalled();
  });

  it("does not return conversations from another workspace", async () => {
    prisma.conversation.findFirst.mockResolvedValue(null);
    await expect(service.get("user-1", "workspace-1", "other")).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.conversation.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "other", workspaceId: "workspace-1" },
    }));
  });
});
