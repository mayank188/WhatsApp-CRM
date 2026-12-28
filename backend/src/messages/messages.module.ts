import { Module } from "@nestjs/common";
import { MediaModule } from "../media/media.module";
import { WorkspacesModule } from "../workspaces/workspaces.module";
import { MessagesController } from "./messages.controller";
import { MessagesService } from "./messages.service";

@Module({
  imports: [MediaModule, WorkspacesModule],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
