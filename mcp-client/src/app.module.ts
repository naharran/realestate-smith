import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { McpClientModule } from './mcp-client/mcp-client.module';
import { StreamerService } from './streamer/streamer.service';
import { SseController } from './sse/sse.controller';
import { ProcessMessageController } from './process-message/process-message.controller';

@Module({
  imports: [
    McpClientModule,
  ],
  controllers: [AppController, SseController, ProcessMessageController],
  providers: [AppService, StreamerService],
})
export class AppModule {}
