import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CampaignStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { WorkspaceAccessService } from "../workspaces/workspace-access.service";
import { CreateCampaignDto } from "./dto/create-campaign.dto";

@Injectable()
export class CampaignsService {
  constructor(private readonly prisma: PrismaService, private readonly workspaces: WorkspaceAccessService) {}

  private async assertAccess(userId: string, workspaceId: string) {
    if (!workspaceId) throw new BadRequestException("x-workspace-id header is required");
    await this.workspaces.assertMember(userId, workspaceId);
  }

  async list(userId: string, workspaceId: string, filters: { status?: string; search?: string; page: number; pageSize: number }) {
    await this.assertAccess(userId, workspaceId);
    const page = Number.isFinite(filters.page) && filters.page > 0 ? Math.min(filters.page, 100000) : 1;
    const pageSize = Number.isFinite(filters.pageSize) && filters.pageSize > 0 ? Math.min(filters.pageSize, 100) : 20;
    const normalizedStatus = filters.status?.toUpperCase();
    if (normalizedStatus && normalizedStatus !== "ALL" && !Object.values(CampaignStatus).includes(normalizedStatus as CampaignStatus)) {
      throw new BadRequestException("Invalid campaign status filter");
    }
    const where: Prisma.CampaignWhereInput = {
      workspaceId,
      ...(normalizedStatus && normalizedStatus !== "ALL" ? { status: normalizedStatus as CampaignStatus } : {}),
      ...(filters.search?.trim() ? { name: { contains: filters.search.trim(), mode: "insensitive" } } : {}),
    };
    const [total, campaigns] = await this.prisma.$transaction([
      this.prisma.campaign.count({ where }),
      this.prisma.campaign.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    ]);
    return { broadcasts: campaigns, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  async create(userId: string, workspaceId: string, input: CreateCampaignDto) {
    await this.assertAccess(userId, workspaceId);
    const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null;
    if (scheduledAt && scheduledAt.getTime() <= Date.now()) throw new BadRequestException("scheduledAt must be in the future");
    const audienceFilter = {
      stages: input.stages ?? [],
      tags: input.tags ?? [],
      excludeOptedOut: input.excludeOptedOut,
    };
    return this.prisma.campaign.create({
      data: {
        workspaceId,
        createdById: userId,
        name: input.name.trim(),
        description: input.description?.trim() || null,
        templateId: input.templateId.trim(),
        audienceFilter,
        scheduledAt,
        status: scheduledAt ? CampaignStatus.SCHEDULED : CampaignStatus.DRAFT,
      },
    });
  }

  async get(userId: string, workspaceId: string, id: string) {
    await this.assertAccess(userId, workspaceId);
    const campaign = await this.prisma.campaign.findFirst({ where: { id, workspaceId }, include: { recipients: { orderBy: { createdAt: "asc" }, take: 100 } } });
    if (!campaign) throw new NotFoundException("Campaign was not found");
    return campaign;
  }

  async report(userId: string, workspaceId: string, id: string) {
    const campaign = await this.get(userId, workspaceId, id);
    const grouped = await this.prisma.campaignRecipient.groupBy({
      by: ["status"],
      where: { campaignId: id },
      _count: { _all: true },
    });
    const counts = Object.fromEntries(grouped.map((entry) => [entry.status, entry._count._all]));
    return {
      broadcastId: campaign.id,
      name: campaign.name,
      status: campaign.status.toLowerCase(),
      createdDate: campaign.createdAt.toISOString(),
      scheduledDate: campaign.scheduledAt?.toISOString() ?? null,
      totalRecipients: campaign.totalRecipients,
      sent: (counts.SENT ?? 0) + (counts.DELIVERED ?? 0) + (counts.READ ?? 0),
      delivered: (counts.DELIVERED ?? 0) + (counts.READ ?? 0),
      read: counts.READ ?? 0,
      failed: counts.FAILED ?? 0,
      pending: (counts.PENDING ?? 0) + (counts.QUEUED ?? 0),
      skipped: counts.SKIPPED ?? 0,
    };
  }

  async send(userId: string, workspaceId: string, id: string) {
    const campaign = await this.get(userId, workspaceId, id);
    if (campaign.status !== CampaignStatus.DRAFT && campaign.status !== CampaignStatus.SCHEDULED) {
      throw new ConflictException("Campaign cannot be sent in its current status");
    }
    const channel = await this.prisma.channelConnection.findFirst({
      where: { workspaceId, type: "WHATSAPP_CLOUD", isActive: true },
      select: { id: true, phoneNumberId: true, accessTokenCiphertext: true },
    });
    if (!channel?.phoneNumberId || !channel.accessTokenCiphertext) {
      throw new ConflictException("No active WhatsApp Cloud API connection is configured for this workspace. Campaign was not sent.");
    }
    throw new ConflictException("WhatsApp campaign delivery is not yet enabled on this backend. Campaign was not sent and its status was not changed.");
  }

  async remove(userId: string, workspaceId: string, id: string) {
    await this.assertAccess(userId, workspaceId);
    const result = await this.prisma.campaign.deleteMany({ where: { id, workspaceId, status: CampaignStatus.DRAFT } });
    if (!result.count) throw new NotFoundException("Draft campaign was not found");
    return { success: true };
  }
}
