import { Body, Controller, Get, Headers, Param, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateMessageDto } from "./dto/create-message.dto";
import { MessagesService } from "./messages.service";

type AuthenticatedRequest = Request & { user: { userId: string } };

@UseGuards(JwtAuthGuard)
@Controller("conversations/:conversationId/messages")
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  list(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Param("conversationId") conversationId: string,
  ) {
    return this.messages.list(req.user.userId, workspaceId, conversationId);
  }

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Param("conversationId") conversationId: string,
    @Body() input: CreateMessageDto,
  ) {
    return this.messages.create(req.user.userId, workspaceId, conversationId, input);
  }
}
