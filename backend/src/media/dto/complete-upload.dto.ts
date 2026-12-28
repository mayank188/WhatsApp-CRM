import { IsString } from "class-validator";

export class CompleteUploadDto {
  @IsString()
  assetId!: string;
}
