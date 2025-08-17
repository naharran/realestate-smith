import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { MessagePattern } from '@nestjs/microservices';
import { ServerService } from './server/server/server.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly serverService: ServerService
  ) {}

  @MessagePattern({ cmd: 'ping' })
  ping(_: any): string {
    return 'pong from B';
  }

  @MessagePattern({ cmd: 'start_server' })
  async startServer(_: any) {
    try {
      await this.serverService.start();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @MessagePattern({ cmd: 'list_tools' })
  async listTools(_: any) {
    try {
      // Get available tools from the server
      const tools = await this.serverService.listTools();
      return { success: true, tools };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @MessagePattern({ cmd: 'call_tool' })
  async callTool(data: { name: string; arguments: any }) {
    try {
      const result = await this.serverService.callTool(data);
      return { success: true, content: result.content };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
