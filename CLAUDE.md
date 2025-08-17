# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository contains a Model Context Protocol (MCP) implementation with several specialized servers:

1. **Weather MCP Server** (`mcp-server.ts`) - Provides weather forecasts and alerts using the NWS API, plus tools for extracting and summarizing PowerPoint slides.
2. **MongoDB MCP Server** (`mcp-mongo.txt`) - Interfaces with MongoDB, providing tools for querying collections and analyzing data.
3. **MCP Client** (`mcp-client.ts`) - A CLI interface that connects to MCP servers and processes user queries using the Llama 3.2 LLM.

The Model Context Protocol (MCP) is implemented using the `@modelcontextprotocol/sdk` to enable structured communication between AI models and tools.

## Commands

### Setup and Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build
```

### Docker Setup (for Llama model)

```bash
# Build and start the Llama 3 Docker container
docker build -t local-llama3 .
docker run -d -p 11434:11434 --name llama3 local-llama3
```

### Running the Application

```bash
# Start the MCP client (connects to specified server)
npm start -- mcp-server.ts

# Start the MongoDB MCP server
npx tsx mcp-mongo.txt
```

### Testing

```bash
# Run the test client for MongoDB server
node test-client.js
```

## Architecture

### Core Components

1. **MCP Server Implementation**
   - Each server (weather, MongoDB) extends the `McpServer` class
   - Exposes resources and tools through a standardized interface
   - Uses StdioServerTransport for communication

2. **MCP Client**
   - Connects to MCP servers via stdio
   - Processes natural language queries
   - Uses Llama 3.2 to determine which tool to call
   - Forwards tool calls to the appropriate MCP server

3. **PowerPoint Tools**
   - Extracts text content from PowerPoint files
   - Includes tools for summarizing presentations

### Communication Flow

1. User inputs a query to the MCP client
2. Client sends the query to Llama 3.2 running in a Docker container
3. Llama determines which tool to use and returns a JSON response
4. Client extracts the tool call from the response
5. Client forwards the tool call to the connected MCP server
6. Server processes the request and returns the result
7. Client formats and displays the result to the user

## Environment Setup

The application requires the following environment variables:

- `OPENAI_API_KEY`: Required for `mcp-client.ts` (even though it's using Llama)
- `MONGODB_URI`: Optional for `mcp-mongo.txt`, defaults to "mongodb://localhost:27017"

These can be set in a `.env` file in the project root.