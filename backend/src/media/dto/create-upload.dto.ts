import { IsInt, IsString, Max, Min, Matches } from "class-validator";

export class CreateUploadDto {
  @IsString()
  @Matches(/^(image\/(jpeg|png|webp|gif)|video\/(mp4|quicktime|webm)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet)|text\/plain)$/)
  contentType!: string;

  @IsInt()
  @Min(1)
  @Max(25 * 1024 * 1024)
  sizeBytes!: number;

  @IsString()
  fileName!: string;
}
