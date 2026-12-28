import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomUUID } from "node:crypto";
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { PrismaService } from "../prisma/prisma.service";
import { WorkspaceAccessService } from "../workspaces/workspace-access.service";
import { CreateUploadDto } from "./dto/create-upload.dto";

const MAX_FILE_BYTES = 25 * 1024 * 1024;

@Injectable()
export class MediaService {
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly workspaces: WorkspaceAccessService,
    config: ConfigService,
  ) {
    const endpoint = config.get<string>("S3_ENDPOINT");
    this.bucket = config.get<string>("S3_BUCKET") ?? "";
    this.s3 = new S3Client({
      region: config.get<string>("S3_REGION") ?? "auto",
      ...(endpoint ? { endpoint } : {}),
      forcePathStyle: config.get<string>("S3_FORCE_PATH_STYLE") === "true",
      credentials: {
        accessKeyId: config.get<string>("S3_ACCESS_KEY_ID") ?? "",
        secretAccessKey: config.get<string>("S3_SECRET_ACCESS_KEY") ?? "",
      },
    });
  }

  private ensureStorageConfigured() {
    if (!this.bucket) throw new ServiceUnavailableException("Media storage is not configured");
  }

  async createUpload(userId: string, workspaceId: string, input: CreateUploadDto) {
    if (!workspaceId) throw new BadRequestException("x-workspace-id header is required");
    await this.workspaces.assertMember(userId, workspaceId);
    this.ensureStorageConfigured();
    if (input.sizeBytes > MAX_FILE_BYTES) throw new BadRequestException("File exceeds 25 MB");

    const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "attachment";
    const storageKey = `${workspaceId}/${randomUUID()}-${safeName}`;
    const uploadUrl = await getSignedUrl(
      this.s3,
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        ContentType: input.contentType,
        ContentLength: input.sizeBytes,
      }),
      { expiresIn: 300 },
    );
    const asset = await this.prisma.mediaAsset.create({
      data: { workspaceId, storageKey, contentType: input.contentType, sizeBytes: input.sizeBytes },
      select: { id: true },
    });
    return { assetId: asset.id, uploadUrl, expiresIn: 300 };
  }

  async completeUpload(userId: string, workspaceId: string, assetId: string) {
    if (!workspaceId) throw new BadRequestException("x-workspace-id header is required");
    await this.workspaces.assertMember(userId, workspaceId);
    this.ensureStorageConfigured();
    const asset = await this.prisma.mediaAsset.findFirst({ where: { id: assetId, workspaceId } });
    if (!asset) throw new BadRequestException("Media asset was not found");

    let object;
    try {
      object = await this.s3.send(new HeadObjectCommand({ Bucket: this.bucket, Key: asset.storageKey }));
    } catch {
      throw new BadRequestException("Upload is incomplete or the file could not be verified");
    }
    if (object.ContentLength !== asset.sizeBytes || object.ContentType !== asset.contentType) {
      throw new BadRequestException("Uploaded file metadata does not match the requested upload");
    }
    return { assetId: asset.id, uploaded: true };
  }

  async getDownloadUrl(userId: string, workspaceId: string, assetId: string) {
    if (!workspaceId) throw new BadRequestException("x-workspace-id header is required");
    await this.workspaces.assertMember(userId, workspaceId);
    this.ensureStorageConfigured();
    const asset = await this.prisma.mediaAsset.findFirst({ where: { id: assetId, workspaceId } });
    if (!asset) throw new BadRequestException("Media asset was not found");
    const url = await getSignedUrl(
      this.s3,
      new GetObjectCommand({ Bucket: this.bucket, Key: asset.storageKey }),
      { expiresIn: 300 },
    );
    const storedName = asset.storageKey.split("/").pop() ?? "attachment";
    const fileName = storedName.replace(/^[0-9a-f-]{36}-/i, "") || "attachment";
    return { url, contentType: asset.contentType, sizeBytes: asset.sizeBytes, fileName };
  }
}
