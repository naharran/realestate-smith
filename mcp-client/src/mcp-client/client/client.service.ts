import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { firstValueFrom } from 'rxjs';
import { OpenAIService } from '../openai.service';

@Injectable()
export class ClientService implements OnModuleInit {
  private mcp: Client;
  private transport: StdioClientTransport | null = null;
  private tools: any[] = [];
  private isStarted = false;
  
  constructor(
    @Inject('MCP_SERVICE') private mcpService: ClientProxy,
    private openaiService: OpenAIService
  ) {
    this.mcp = new Client({ name: "mcp-client-service", version: "1.0.0" });
  }
   async onModuleInit() {
     // Wait for the microservice to start
     await this.mcpService.connect();
     if (!this.isStarted) {
       await this.connect();
     }
   }
   
   private async connect() {
     try {
       // Call the microservice to start the MCP server
       const startResult = await firstValueFrom(
         this.mcpService.send({ cmd: 'start_server' }, {})
       );
       
       if (!startResult.success) {
         throw new Error(`Failed to start MCP server: ${startResult.error}`);
       }
       
       // Get the list of available tools
       const toolsResult = await firstValueFrom(
         this.mcpService.send({ cmd: 'list_tools' }, {})
       );
       
       if (toolsResult.success) {
         this.tools = toolsResult.tools;
         console.log("MCP Client connected to server with tools:", this.tools.map(tool => tool.name));
       }
       
       this.isStarted = true;
     } catch (error) {
       console.error("Error connecting to MCP Server microservice:", error);
       throw error;
     }
   }

   async processQuery(query: string) {
     // Convert MCP tools to OpenAI function format
     const openaiTools = this.tools.map(tool => {
       // Convert Zod schema to OpenAI function parameters
       let parameters = {
         type: "object",
         properties: {},
         required: []
       };
       
       if (tool.inputSchema && typeof tool.inputSchema === 'object') {
         // Handle Zod schema - extract shape if available
         if (tool.inputSchema.shape) {
           const shape = tool.inputSchema.shape;
           const properties: any = {};
           const required: string[] = [];
           
           Object.entries(shape).forEach(([key, schema]: [string, any]) => {
             if (schema && typeof schema === 'object') {
               // Extract type and description from Zod schema
               let type = 'string';
               let description = '';
               
               if (schema._def && schema._def.typeName) {
                 switch (schema._def.typeName) {
                   case 'ZodString':
                     type = 'string';
                     break;
                   case 'ZodNumber':
                     type = 'number';
                     break;
                   case 'ZodBoolean':
                     type = 'boolean';
                     break;
                   case 'ZodArray':
                     type = 'array';
                     break;
                   case 'ZodObject':
                     type = 'object';
                     break;
                 }
               }
               
               // Extract description if available
               if (schema.description) {
                 description = schema.description;
               }
               
               properties[key] = {
                 type,
                 description: description || `Parameter: ${key}`
               };
               
               // Check if required (Zod doesn't have a direct required property, so we'll assume all are required for now)
               required.push(key);
             }
           });
           
           parameters = {
             type: "object",
             properties,
             required
           };
         }
       }
       
       return {
         type: "function",
         function: {
           name: tool.name,
           description: tool.description || `Tool: ${tool.name}`,
           parameters
         }
       };
     });

     // Create the initial conversation with proper typing
     let conversation: Array<{ role: string; content: string | null; tool_calls?: any[]; tool_call_id?: string }> = [
       {
         role: "system",
         content: `You are a smart assistant connected to tools. 
         When a user query requires using a tool, use the appropriate function to get the data.`
       },
       { role: "user", content: query }
     ];

     // First call to OpenAI to get function call if needed
     const firstResponse = await this.openaiService.generateResponseWithFunctions(
       conversation,
       openaiTools
     );

     if (firstResponse.functionCall) {
       console.log("Function call detected:", firstResponse.functionCall);
       
       try {
         // Call the MCP tool through the microservice
         const result = await firstValueFrom(
           this.mcpService.send(
             { cmd: 'call_tool' },
             { name: firstResponse.functionCall.name, arguments: JSON.parse(firstResponse.functionCall.arguments) }
           )
         ) as { success: boolean; content?: any[]; error?: string };
         
         if (!result.success) {
           throw new Error(`Tool call failed: ${result.error}`);
         }

         // Add the function call result to the conversation
         conversation.push({
           role: "assistant",
           content: null,
           tool_calls: [{
             id: firstResponse.functionCall.callId,
             type: "function",
             function: {
               name: firstResponse.functionCall.name,
               arguments: firstResponse.functionCall.arguments
             }
           }]
         });

         // Add the function result
         conversation.push({
           role: "tool",
           tool_call_id: firstResponse.functionCall.callId,
           content: JSON.stringify(result.content)
         });

         // Second call to OpenAI to get the final response
         const finalResponse = await this.openaiService.generateResponseWithFunctions(
           conversation,
           openaiTools,
           'none' // Don't allow more function calls
         );

         if (finalResponse.content) {
           return finalResponse.content;
         } else {
           return "Unable to generate response after tool execution.";
         }

       } catch (error) {
         console.error("Error executing tool:", error);
         return `Error executing tool: ${error.message}`;
       }
     } else if (firstResponse.content) {
       // No function call needed, return the direct response
       return firstResponse.content;
     } else {
       return "Unable to generate response.";
     }
   }
}
