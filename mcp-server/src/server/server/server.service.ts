import { Injectable, OnModuleInit } from '@nestjs/common';
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { loadToolsToRegistry } from './tools/tools';
import { ClientService } from 'src/mongo-db/client/client.service';
import { OpenAIService } from './openai.service';

@Injectable()
export class ServerService  implements OnModuleInit {
    private server: McpServer;
    public transport: StdioServerTransport;
    private connected = false;
    private toolRegistry = new Map<string, any>();

    constructor(
        private readonly mongoClientService: ClientService,
        private readonly openaiService: OpenAIService
    ) {
        // Initialize the server here
        this.server = new McpServer({
            name: "shipment-tracking",
            version: "1.0.0",
            capabilities: {
                resources: {},
                tools: {},
            },
        });
        
        // Create a new transport for this server
        this.transport = new StdioServerTransport();
    }

    async onModuleInit() {
        // Initialize when the module loads
        await this.start();
    }

    async start() {
        // Only load tools if not already done
        if (!this.connected) {
            try {
                // Load tools to our registry for TCP communication
                await loadToolsToRegistry(this, this.mongoClientService, this.openaiService);
                
                this.connected = true;
                console.log("MCP Server tools loaded and ready");
            } catch (error) {
                console.error("Error loading MCP Server tools:", error);
                throw error;
            }
        } else {
            console.log("MCP Server already configured");
        }
    }
    
    // Method to register tools and store them for later access
    registerTool(name: string, description: string, inputSchema: any, handler: any) {
        // Create a wrapper handler that logs which registry is being used
        const wrappedHandler = async (...args: any[]) => {
            console.log(`Tool ${name} called through MCP server with args:`, args);
            return await handler(...args);
        };
        
        // Convert Zod schema to JSON Schema if it's a Zod schema
        let jsonSchema = inputSchema;
        if (inputSchema && typeof inputSchema === 'object' && inputSchema._def) {
            // This is a Zod schema, convert it to JSON Schema
            try {
                jsonSchema = inputSchema._def.schema || inputSchema;
                console.log(`Converted Zod schema for ${name} to JSON Schema:`, jsonSchema);
            } catch (error) {
                console.warn(`Could not convert Zod schema for ${name}:`, error);
            }
        }
        
        this.toolRegistry.set(name, {
            name,
            description,
            inputSchema,
            handler
        });
        
        // Also register with the MCP server
        this.server.tool(name, description, jsonSchema, wrappedHandler);
    }

    async callTool(data: { name: string; arguments: any }) {
        try {
            console.log("callTool called with data:", data);
            
            // Find the tool in our registry
            const tool = this.toolRegistry.get(data.name);
            
            if (!tool) {
                throw new Error(`Tool ${data.name} not found`);
            }
            
            console.log("Tool found:", tool.name);
            console.log("Arguments being passed to handler:", data.arguments);
            
            // Call the tool handler directly
            // MCP tools expect arguments to be passed as an object, not destructured
            const result = await tool.handler(data.arguments);
            
            return result;
        } catch (error) {
            console.error(`Error calling tool ${data.name}:`, error);
            throw error;
        }
    }
    
    async listTools() {
        try {
            // Return the list of available tools from our registry
            const tools = Array.from(this.toolRegistry.values()).map(tool => ({
                name: tool.name,
                description: tool.description,
                inputSchema: tool.inputSchema
            }));
            return tools;
        } catch (error) {
            console.error('Error listing tools:', error);
            throw error;
        }
    }
}

   
