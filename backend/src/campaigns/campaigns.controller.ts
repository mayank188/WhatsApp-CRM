import { Body, Controller, Delete, Get, Headers, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateCampaignDto } from "./dto/create-campaign.dto";
import { CampaignsService } from "./campaigns.service";

type AuthenticatedRequest = Request & { user: { userId: string } };

@UseGuards(JwtAuthGuard)
@Controller("broadcasts")
export class CampaignsController {
  constructor(private readonly campaigns: CampaignsService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string,
    @Query("status") status?: string, @Query("search") search?: string,
    @Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.campaigns.list(req.user.userId, workspaceId, { status, search, page: Number(page ?? 1), pageSize: Number(pageSize ?? 20) });
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Body() input: CreateCampaignDto) {
    return this.campaigns.create(req.user.userId, workspaceId, input);
  }

  @Get(":id")
  get(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string) {
    return this.campaigns.get(req.user.userId, workspaceId, id);
  }

  @Get(":id/report")
  report(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string) {
    return this.campaigns.report(req.user.userId, workspaceId, id);
  }

  @Post(":id/send")
  send(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string) {
    return this.campaigns.send(req.user.userId, workspaceId, id);
  }

  @Delete(":id")
  remove(@Req() req: AuthenticatedRequest, @Headers("x-workspace-id") workspaceId: string, @Param("id") id: string) {
    return this.campaigns.remove(req.user.userId, workspaceId, id);
  }
}
