import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { WorkspaceAccessService } from "../workspaces/workspace-access.service";
import { BulkContactDto } from "./dto/bulk-contact.dto";
import { CreateContactDto } from "./dto/create-contact.dto";
import { UpdateContactDto } from "./dto/update-contact.dto";

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService, private readonly workspaces: WorkspaceAccessService) {}

  private async assertWorkspace(userId: string, workspaceId: string) {
    if (!workspaceId) throw new BadRequestException("x-workspace-id header is required");
    await this.workspaces.assertMember(userId, workspaceId);
  }

  private async assertAssignee(workspaceId: string, assignedTo?: string | null) {
    const userId = assignedTo?.trim();
    if (!userId) return;
    const membership = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
      select: { id: true },
    });
    if (!membership) throw new BadRequestException("Assigned agent must belong to this workspace");
  }

  async list(userId: string, workspaceId: string, filters: { search?: string; stage?: string; source?: string; tag?: string; page: number; pageSize: number }) {
    await this.assertWorkspace(userId, workspaceId);
    const page = Number.isFinite(filters.page) && filters.page > 0 ? Math.min(filters.page, 100000) : 1;
    const pageSize = Number.isFinite(filters.pageSize) && filters.pageSize > 0 ? Math.min(filters.pageSize, 100) : 20;
    const search = filters.search?.trim();
    const where: Prisma.ContactWhereInput = {
      workspaceId,
      ...(filters.stage ? { stage: filters.stage } : {}),
      ...(filters.source ? { source: filters.source } : {}),
      ...(filters.tag ? { tags: { has: filters.tag } } : {}),
      ...(search ? { OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ] } : {}),
    };
    const [total, contacts] = await this.prisma.$transaction([
      this.prisma.contact.count({ where }),
      this.prisma.contact.findMany({ where, orderBy: [{ updatedAt: "desc" }], skip: (page - 1) * pageSize, take: pageSize }),
    ]);
    return { contacts, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  async get(userId: string, workspaceId: string, id: string) {
    await this.assertWorkspace(userId, workspaceId);
    const contact = await this.prisma.contact.findFirst({ where: { id, workspaceId } });
    if (!contact) throw new NotFoundException("Contact was not found");
    return contact;
  }

  async profile(userId: string, workspaceId: string, id: string) {
    await this.assertWorkspace(userId, workspaceId);
    const contact = await this.prisma.contact.findFirst({
      where: { id, workspaceId },
      include: {
        conversations: {
          orderBy: { updatedAt: "desc" },
          include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
        },
      },
    });
    if (!contact) throw new NotFoundException("Contact was not found");
    const conversations = contact.conversations.map((conversation) => ({
      id: conversation.id,
      contactId: contact.id,
      contactName: contact.name,
      phone: contact.phone,
      contactPhone: contact.phone,
      status: conversation.status === "RESOLVED" ? "resolved" : "active",
      lastMessage: conversation.messages[0]?.text ?? "",
      lastMessageTime: conversation.messages[0]?.createdAt?.toISOString() ?? conversation.lastMessageAt?.toISOString(),
      unreadCount: 0,
    }));
    return { contact: { ...contact, conversations: undefined }, conversations, bookings: [] };
  }

  async create(userId: string, workspaceId: string, input: CreateContactDto) {
    await this.assertWorkspace(userId, workspaceId);
    const phone = input.phone?.trim() || null;
    const email = input.email?.trim().toLowerCase() || null;
    if (!phone && !email) throw new BadRequestException("A phone number or email is required");
    if (phone) {
      const duplicate = await this.prisma.contact.findFirst({ where: { workspaceId, phone } });
      if (duplicate) throw new BadRequestException("A contact with this phone number already exists");
    }
    if (email) {
      const duplicate = await this.prisma.contact.findFirst({ where: { workspaceId, email } });
      if (duplicate) throw new BadRequestException("A contact with this email already exists");
    }
    const assignedTo = input.assignedTo?.trim() || null;
    await this.assertAssignee(workspaceId, assignedTo);
    return this.prisma.contact.create({
      data: {
        workspaceId, name: input.name.trim(), phone, email,
        source: input.source?.trim() || "Manual",
        stage: input.stage?.trim() || "new",
        assignedTo,
        notes: input.notes?.trim() || null,
        tags: input.tags ?? [],
        customFields: input.customFields as Prisma.InputJsonValue | undefined,
        followUpDate: input.followUpDate ? new Date(input.followUpDate) : null,
      },
    });
  }

  async update(userId: string, workspaceId: string, id: string, input: UpdateContactDto) {
    await this.assertWorkspace(userId, workspaceId);
    const existing = await this.prisma.contact.findFirst({ where: { id, workspaceId }, select: { id: true } });
    if (!existing) throw new NotFoundException("Contact was not found");
    if (input.assignedTo !== undefined) await this.assertAssignee(workspaceId, input.assignedTo);
    const phone = input.phone === undefined ? undefined : input.phone.trim() || null;
    const email = input.email === undefined ? undefined : input.email.trim().toLowerCase() || null;
    if (phone) {
      const duplicate = await this.prisma.contact.findFirst({ where: { workspaceId, phone, NOT: { id } } });
      if (duplicate) throw new BadRequestException("A contact with this phone number already exists");
    }
    if (email) {
      const duplicate = await this.prisma.contact.findFirst({ where: { workspaceId, email, NOT: { id } } });
      if (duplicate) throw new BadRequestException("A contact with this email already exists");
    }
    return this.prisma.contact.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(email !== undefined ? { email } : {}),
        ...(input.source !== undefined ? { source: input.source.trim() } : {}),
        ...(input.stage !== undefined ? { stage: input.stage.trim() } : {}),
        ...(input.assignedTo !== undefined ? { assignedTo: input.assignedTo.trim() || null } : {}),
        ...(input.notes !== undefined ? { notes: input.notes.trim() || null } : {}),
        ...(input.tags !== undefined ? { tags: input.tags } : {}),
        ...(input.customFields !== undefined ? { customFields: input.customFields as Prisma.InputJsonValue } : {}),
        ...(input.followUpDate !== undefined ? { followUpDate: input.followUpDate ? new Date(input.followUpDate) : null } : {}),
      },
    });
  }

  async remove(userId: string, workspaceId: string, id: string) {
    await this.assertWorkspace(userId, workspaceId);
    const result = await this.prisma.contact.deleteMany({ where: { id, workspaceId } });
    if (!result.count) throw new NotFoundException("Contact was not found");
    return { success: true };
  }

  async bulkUpdate(userId: string, workspaceId: string, input: BulkContactDto) {
    await this.assertWorkspace(userId, workspaceId);
    if (input.ids.length > 500) throw new BadRequestException("A maximum of 500 contacts can be updated at once");
    const data: Prisma.ContactUpdateManyMutationInput = {};
    if (input.stage !== undefined) data.stage = input.stage;
    if (input.tags !== undefined) data.tags = input.tags;
    if (input.assignedTo !== undefined) {
      await this.assertAssignee(workspaceId, input.assignedTo);
      data.assignedTo = input.assignedTo?.trim() || null;
    }
    if (!Object.keys(data).length) throw new BadRequestException("No bulk update fields were provided");
    const result = await this.prisma.contact.updateMany({ where: { workspaceId, id: { in: input.ids } }, data });
    return { updated: result.count };
  }

  async bulkDelete(userId: string, workspaceId: string, ids: string[]) {
    await this.assertWorkspace(userId, workspaceId);
    if (!ids.length || ids.length > 500) throw new BadRequestException("Provide between 1 and 500 contact ids");
    const result = await this.prisma.contact.deleteMany({ where: { workspaceId, id: { in: ids } } });
    return { deleted: result.count };
  }
}
