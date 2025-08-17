import { Module } from '@nestjs/common';
import { ClientService } from './client/client.service';
import { OpenAIService } from './openai.service';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
    imports: [
           ClientsModule.register([
              {
                name: 'MCP_SERVICE',
                transport: Transport.TCP,
                options: { host: '127.0.0.1', port: 4001 },
              },
            ])
    ],
    providers:[ClientService, OpenAIService],
    exports: [ClientService, OpenAIService],
})
export class McpClientModule {}
