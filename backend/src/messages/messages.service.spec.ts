import { BadRequestException, NotFoundException } from "@nestjs/common";
import { MessageDirection, MessageStatus } from "@prisma/client";
import { MessagesService } from "./messages.service";

describe("MessagesService", () => {
  const tx = {
    message: { create: jest.fn() },
    conversation: { update: jest.fn() },
  };
  const prisma = {
    conversation: { findFirst: jest.fn() },
    message: { findMany: jest.fn() },
    mediaAsset: { findMany: jest.fn() },
    $transaction: jest.fn((callback: (client: typeof tx) => unknown) => callback(tx)),
  };
  const workspaces = { assertMember: jest.fn() };
  const media = { completeUpload: jest.fn() };
  let service: MessagesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new MessagesService(prisma as any, workspaces as any, media as any);
    prisma.conversation.findFirst.mockResolvedValue({ id: "conversation-1" });
    prisma.mediaAsset.findMany.mockResolvedValue([]);
    tx.message.create.mockResolvedValue({ id: "message-1", createdAt: new Date("2026-12-28T12:00:00Z") });
    tx.conversation.update.mockResolvedValue({});
  });

  it("requires a workspace header", async () => {
    await expect(service.list("user-1", "", "conversation-1")).rejects.toBeInstanceOf(BadRequestException);
  });

  it("rejects conversations outside the requested workspace", async () => {
    prisma.conversation.findFirst.mockResolvedValue(null);
    await expect(service.list("user-1", "workspace-1", "conversation-1")).rejects.toBeInstanceOf(NotFoundException);
  });

  it("rejects an empty message", async () => {
    await expect(service.create("user-1", "workspace-1", "conversation-1", {})).rejects.toBeInstanceOf(BadRequestException);
  });

  it("verifies workspace-owned media and persists the message as queued", async () => {
    prisma.mediaAsset.findMany.mockResolvedValue([{ id: "asset-1" }]);
    media.completeUpload.mockResolvedValue({ assetId: "asset-1", uploaded: true });

    await service.create("user-1", "workspace-1", "conversation-1", {
      text: "  Here is the file  ",
      mediaAssetIds: ["asset-1"],
    });

    expect(media.completeUpload).toHaveBeenCalledWith("user-1", "workspace-1", "asset-1");
    expect(tx.message.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        direction: MessageDirection.OUTBOUND,
        status: MessageStatus.QUEUED,
        text: "Here is the file",
        metadata: { mediaAssetIds: ["asset-1"] },
      }),
    }));
    expect(tx.conversation.update).toHaveBeenCalled();
  });
});
