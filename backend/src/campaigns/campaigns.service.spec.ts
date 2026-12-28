import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { CampaignsService } from "./campaigns.service";

describe("CampaignsService", () => {
  const prisma = {
    campaign: {
      count: jest.fn(), findMany: jest.fn(), create: jest.fn(), findFirst: jest.fn(), deleteMany: jest.fn(),
    },
    campaignRecipient: { groupBy: jest.fn() },
    channelConnection: { findFirst: jest.fn() },
    $transaction: jest.fn(),
  };
  const workspaces = { assertMember: jest.fn() };
  let service: CampaignsService;

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((operations) => Promise.all(operations));
    service = new CampaignsService(prisma as any, workspaces as any);
  });

  it("requires workspace context", async () => {
    await expect(service.list("user-1", "", { page: 1, pageSize: 20 })).rejects.toBeInstanceOf(BadRequestException);
  });

  it("lists only campaigns in the selected workspace", async () => {
    prisma.campaign.count.mockResolvedValue(1);
    prisma.campaign.findMany.mockResolvedValue([{ id: "campaign-1" }]);
    await expect(service.list("user-1", "workspace-1", { page: 1, pageSize: 20 })).resolves.toMatchObject({
      broadcasts: [{ id: "campaign-1" }], total: 1, page: 1, pageSize: 20,
    });
    expect(workspaces.assertMember).toHaveBeenCalledWith("user-1", "workspace-1");
    expect(prisma.campaign.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { workspaceId: "workspace-1" },
    }));
  });

  it("rejects invalid status filters", async () => {
    await expect(service.list("user-1", "workspace-1", { status: "sent;drop", page: 1, pageSize: 20 }))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.campaign.findMany).not.toHaveBeenCalled();
  });

  it("rejects schedules in the past", async () => {
    await expect(service.create("user-1", "workspace-1", {
      name: "Launch", templateId: "template-1", excludeOptedOut: true,
      scheduledAt: "2020-01-01T00:00:00.000Z",
    })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.campaign.create).not.toHaveBeenCalled();
  });

  it("creates a draft campaign with workspace-scoped creator and normalized audience filter", async () => {
    prisma.campaign.create.mockResolvedValue({ id: "campaign-1", status: "DRAFT" });
    await expect(service.create("user-1", "workspace-1", {
      name: "  Launch  ", templateId: "template-1", excludeOptedOut: true, stages: ["warm"], tags: ["VIP"],
    })).resolves.toEqual({ id: "campaign-1", status: "DRAFT" });
    expect(prisma.campaign.create).toHaveBeenCalledWith({ data: expect.objectContaining({
      workspaceId: "workspace-1", createdById: "user-1", name: "Launch", templateId: "template-1",
      status: "DRAFT", audienceFilter: { stages: ["warm"], tags: ["VIP"], excludeOptedOut: true },
    }) });
  });

  it("does not claim a campaign was sent when WhatsApp is not connected", async () => {
    prisma.campaign.findFirst.mockResolvedValue({
      id: "campaign-1", workspaceId: "workspace-1", status: "DRAFT", recipients: [],
    });
    prisma.channelConnection.findFirst.mockResolvedValue(null);
    await expect(service.send("user-1", "workspace-1", "campaign-1")).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.campaign.update).toBeUndefined();
  });

  it("does not claim delivery when a channel exists but provider delivery is not enabled", async () => {
    prisma.campaign.findFirst.mockResolvedValue({
      id: "campaign-1", workspaceId: "workspace-1", status: "DRAFT", recipients: [],
    });
    prisma.channelConnection.findFirst.mockResolvedValue({
      id: "channel-1", phoneNumberId: "phone-id", accessTokenCiphertext: "ciphertext",
    });
    await expect(service.send("user-1", "workspace-1", "campaign-1")).rejects.toBeInstanceOf(ConflictException);
  });

  it("hides campaigns belonging to another workspace", async () => {
    prisma.campaign.findFirst.mockResolvedValue(null);
    await expect(service.get("user-1", "workspace-1", "foreign-campaign")).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.campaign.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "foreign-campaign", workspaceId: "workspace-1" },
    }));
  });
});
