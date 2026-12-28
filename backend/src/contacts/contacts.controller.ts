import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { BulkContactDto } from "./dto/bulk-contact.dto";
import { CreateContactDto } from "./dto/create-contact.dto";
import { UpdateContactDto } from "./dto/update-contact.dto";
import { ContactsService } from "./contacts.service";

type AuthenticatedRequest = Request & { user: { userId: string } };

@UseGuards(JwtAuthGuard)
@Controller("contacts")
export class ContactsController {
  constructor(private readonly contacts: ContactsService) {}

  @Get()
  list(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Query("search") search?: string,
    @Query("stage") stage?: string,
    @Query("source") source?: string,
    @Query("tag") tag?: string,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
  ) {
    return this.contacts.list(req.user.userId, workspaceId, {
      search, stage, source, tag,
      page: Number(page ?? 1),
      pageSize: Number(pageSize ?? 20),
    });
  }

  @Get(":id/profile")
  profile(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string) {
    return this.contacts.profile(req.user.userId, workspaceId, id);
  }

  @Get(":id")
  get(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string) {
    return this.contacts.get(req.user.userId, workspaceId, id);
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Body() input: CreateContactDto) {
    return this.contacts.create(req.user.userId, workspaceId, input);
  }

  @Patch(":id")
  update(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string, @Body() input: UpdateContactDto) {
    return this.contacts.update(req.user.userId, workspaceId, id, input);
  }

  @Delete("bulk")
  bulkDelete(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Body() input: BulkContactDto) {
    return this.contacts.bulkDelete(req.user.userId, workspaceId, input.ids);
  }

  @Delete(":id")
  remove(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string) {
    return this.contacts.remove(req.user.userId, workspaceId, id);
  }

  @Post("bulk")
  bulkUpdate(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Body() input: BulkContactDto) {
    return this.contacts.bulkUpdate(req.user.userId, workspaceId, input);
  }

  @Delete("bulk")
  bulkDelete(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Body() input: BulkContactDto) {
    return this.contacts.bulkDelete(req.user.userId, workspaceId, input.ids);
  }
}
