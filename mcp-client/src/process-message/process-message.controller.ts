import { Body, Controller, Get, Post } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ClientService } from 'src/mcp-client/client/client.service';
import { StreamerService } from 'src/streamer/streamer.service';

@Controller('process-message')
export class ProcessMessageController {
     constructor(private readonly streamService: StreamerService, private readonly mcpClient: ClientService) {}
    @Post()
  async startProcess(@Body('text') text: string, @Body('id') id: string): Promise<void > {

    (async () => {
   const res = await this.mcpClient.processQuery(text);
   console.log(`Process result for ${id}:`, res);
   this.streamService.pushToStream(id, res);
    })()

  }
  @Get()
  async getId(): Promise<{ streamId: string }> {
    const id = randomUUID();
     return { streamId: id };
  }
}
