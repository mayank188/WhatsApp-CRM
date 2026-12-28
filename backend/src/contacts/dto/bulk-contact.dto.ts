import { IsArray, IsIn, IsOptional, IsString, ArrayNotEmpty, MaxLength } from "class-validator";

export class BulkContactDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  ids!: string[];

  @IsOptional()
  @IsString()
  @MaxLength(80)
  stage?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(160)
  assignedTo?: string;
}
