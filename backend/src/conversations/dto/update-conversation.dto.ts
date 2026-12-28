import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateConversationDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  assignedToId?: string | null;

  @IsOptional()
  @IsIn(["OPEN", "RESOLVED", "ARCHIVED"])
  status?: "OPEN" | "RESOLVED" | "ARCHIVED";

  @IsOptional()
  @IsIn(["HUMAN", "BOT"])
  automationMode?: "HUMAN" | "BOT";
}
