import { Body, Controller, Get, Headers, Param, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CompleteUploadDto } from "./dto/complete-upload.dto";
import { CreateUploadDto } from "./dto/create-upload.dto";
import { MediaService } from "./media.service";

type AuthenticatedRequest = Request & { user: { userId: string } };

@UseGuards(JwtAuthGuard)
@Controller("media")
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post("uploads")
  createUpload(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Body() input: CreateUploadDto,
  ) {
    return this.media.createUpload(req.user.userId, workspaceId, input);
  }

  @Post("uploads/complete")
  completeUpload(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Body() input: CompleteUploadDto,
  ) {
    return this.media.completeUpload(req.user.userId, workspaceId, input.assetId);
  }

  @Get(":assetId/download")
  getDownloadUrl(
    @Req() req: AuthenticatedRequest,
    @Headers("x-workspace-id") workspaceId: string,
    @Param("assetId") assetId: string,
  ) {
    return this.media.getDownloadUrl(req.user.userId, workspaceId, assetId);
  }
}
