import { Controller, Get, Headers, Param, Query, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { ConversationsService } from "./conversations.service";

type AuthenticatedRequest = Request & { user: { userId: string } };

@UseGuards(JwtAuthGuard)
@Controller("conversations")
export class ConversationsController {
  constructor(private readonly conversations: ConversationsService) {}

  @Get()
  list(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Query("search") search?: string,
    @Query("status") status?: string,
  ) {
    return this.conversations.list(req.user.userId, workspaceId, { search, status });
  }

  @Get(":conversationId")
  get(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Param("conversationId") conversationId: string,
  ) {
    return this.conversations.get(req.user.userId, workspaceId, conversationId);
  }
}
