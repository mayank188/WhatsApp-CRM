import { IsInt, IsString, Max, Min, Matches } from "class-validator";

const ALLOWED_MEDIA_TYPES = [
  "image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic", "image/heif",
  "video/mp4", "video/quicktime", "video/webm", "video/3gpp",
  "application/pdf", "application/msword", "application/vnd.ms-excel",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain", "text/csv",
];

const escapedTypes = ALLOWED_MEDIA_TYPES.map((type) => type.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&"));
const allowedMediaTypePattern = new RegExp(`^(?:${escapedTypes.join("|")})$`);

export class CreateUploadDto {
  @IsString()
  @Matches(allowedMediaTypePattern, { message: "Unsupported attachment type" })
  contentType!: string;

  @IsInt()
  @Min(1)
  @Max(25 * 1024 * 1024)
  sizeBytes!: number;

  @IsString()
  fileName!: string;
}
