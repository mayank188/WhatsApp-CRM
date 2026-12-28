import { BadRequestException, NotFoundException } from "@nestjs/common";
import { ContactsService } from "./contacts.service";

describe("ContactsService", () => {
  const prisma = {
    contact: {
      count: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      deleteMany: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
    workspaceMember: { findUnique: jest.fn() },
  };
  const workspaces = { assertMember: jest.fn() };
  let service: ContactsService;

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((operations) => Promise.all(operations));
    prisma.workspaceMember.findUnique.mockResolvedValue({ id: "membership-1" });
    service = new ContactsService(prisma as any, workspaces as any);
  });

  it("requires a workspace id", async () => {
    await expect(service.list("user-1", "", { page: 1, pageSize: 20 })).rejects.toBeInstanceOf(BadRequestException);
  });

  it("checks workspace membership and scopes contact lists to that workspace", async () => {
    prisma.contact.count.mockResolvedValue(1);
    prisma.contact.findMany.mockResolvedValue([{ id: "contact-1" }]);
    await expect(service.list("user-1", "workspace-1", { page: 1, pageSize: 20 })).resolves.toMatchObject({
      contacts: [{ id: "contact-1" }], total: 1, page: 1, pageSize: 20, totalPages: 1,
    });
    expect(workspaces.assertMember).toHaveBeenCalledWith("user-1", "workspace-1");
    expect(prisma.contact.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { workspaceId: "workspace-1" }, skip: 0, take: 20,
    }));
  });

  it("rejects contacts without a phone number or email", async () => {
    await expect(service.create("user-1", "workspace-1", { name: "Asha" })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.contact.create).not.toHaveBeenCalled();
  });

  it("rejects creating a contact assigned to a user outside the workspace", async () => {
    prisma.workspaceMember.findUnique.mockResolvedValue(null);
    await expect(service.create("user-1", "workspace-1", {
      name: "Asha", phone: "+15550001111", assignedTo: "outsider",
    })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.contact.create).not.toHaveBeenCalled();
  });

  it("rejects bulk assignment to a user outside the workspace", async () => {
    prisma.workspaceMember.findUnique.mockResolvedValue(null);
    await expect(service.bulkUpdate("user-1", "workspace-1", {
      ids: ["contact-1"], assignedTo: "outsider",
    })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.contact.updateMany).not.toHaveBeenCalled();
  });

  it("does not expose contacts from another workspace", async () => {
    prisma.contact.findFirst.mockResolvedValue(null);
    await expect(service.get("user-1", "workspace-1", "contact-foreign")).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.contact.findFirst).toHaveBeenCalledWith({ where: { id: "contact-foreign", workspaceId: "workspace-1" } });
  });

  it("scopes bulk updates to the requested workspace", async () => {
    prisma.contact.updateMany.mockResolvedValue({ count: 2 });
    await expect(service.bulkUpdate("user-1", "workspace-1", { ids: ["a", "b"], stage: "warm" })).resolves.toEqual({ updated: 2 });
    expect(prisma.contact.updateMany).toHaveBeenCalledWith({
      where: { workspaceId: "workspace-1", id: { in: ["a", "b"] } }, data: { stage: "warm" },
    });
  });
});
