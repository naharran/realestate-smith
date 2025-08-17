# MCP Project Migration Guide

This document outlines the major changes made to migrate the MCP project from local MongoDB and Ollama to cloud MongoDB and OpenAI.

## Changes Made

### 1. MongoDB Cloud Integration

#### Enhanced MongoDB Client Service (`mcp-server/src/mongo-db/client/client.service.ts`)
- **Cloud-optimized connection settings**: Increased connection pool sizes, timeouts, and retry mechanisms
- **TLS/SSL support**: Automatic detection and configuration for cloud MongoDB connections
- **Compression**: Enabled zlib compression for cloud deployments
- **Enhanced logging**: Cloud-specific connection information and status reporting
- **Connection monitoring**: Improved heartbeat frequency and health checks
- **Cloud detection**: Automatic detection of cloud vs local MongoDB connections

#### Key Configuration Changes:
```typescript
// Enhanced connection options for cloud
maxPoolSize: 20, // Increased from 10
minPoolSize: 5,  // Increased from 2
connectTimeoutMS: 30000, // Increased from 10000
socketTimeoutMS: 60000, // Increased from 45000
serverSelectionTimeoutMS: 30000, // Increased from 10000

// Cloud-specific optimizations
compressors: ['zlib'],
zlibCompressionLevel: 6,
tls: true, // Auto-detected for cloud connections
heartbeatFrequencyMS: 10000,
```

### 2. OpenAI Integration (Replacing Ollama)

#### New OpenAI Services
- **Server OpenAI Service** (`mcp-server/src/server/server/openai.service.ts`)
- **Client OpenAI Service** (`mcp-client/src/mcp-client/openai.service.ts`)

#### Features:
- **API Key Management**: Secure environment variable configuration
- **Model Selection**: Configurable OpenAI model (defaults to gpt-4o-mini)
- **Error Handling**: Comprehensive error handling with retry logic
- **Streaming Support**: Ready for future streaming implementations
- **Timeout Management**: 60-second timeout with configurable retries

#### Migration from Ollama:
```typescript
// Before (Ollama)
const res = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "llama3.2",
    messages,
    stream: false,
  }),
});
const data = await res.json();
const content = data.message?.content || "";

// After (OpenAI)
const content = await this.openaiService.generateResponse(messages);
```

### 3. Package Dependencies

#### Server Dependencies Added:
```json
{
  "openai": "^4.28.0"
}
```

#### Client Dependencies Added:
```json
{
  "openai": "^4.28.0"
}
```

### 4. Environment Configuration

#### Required Environment Variables:

**Server (.env):**
```bash
# MongoDB Cloud Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini  # Optional, defaults to gpt-4o-mini
```

**Client (.env):**
```bash
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini  # Optional, defaults to gpt-4o-mini
```

## Setup Instructions

### 1. Install Dependencies
```bash
# Server
cd mcp-server
npm install

# Client
cd mcp-client
npm install
```

### 2. Configure Environment Variables
1. Copy the example environment files:
   ```bash
   cp mcp-server/env.example mcp-server/.env
   cp mcp-client/env.example mcp-client/.env
   ```

2. Update the `.env` files with your actual values:
   - Set `MONGODB_URI` to your cloud MongoDB connection string
   - Set `OPENAI_API_KEY` to your OpenAI API key

### 3. Test the Setup
```bash
# Start the server
cd mcp-server
npm run start:dev

# Start the client (in another terminal)
cd mcp-client
npm run start:dev
```

## Benefits of the Migration

### MongoDB Cloud:
- **Scalability**: Better connection pooling and resource management
- **Reliability**: Enhanced retry logic and connection monitoring
- **Performance**: Compression and optimized timeouts for cloud environments
- **Monitoring**: Better logging and health check capabilities

### OpenAI:
- **Model Quality**: Access to state-of-the-art language models
- **Reliability**: Professional API service with 99.9% uptime
- **Scalability**: No local resource constraints
- **Features**: Advanced capabilities like function calling and streaming

## Troubleshooting

### Common Issues:

1. **MongoDB Connection Failed**
   - Verify your `MONGODB_URI` is correct
   - Check network connectivity to your cloud MongoDB instance
   - Ensure your IP is whitelisted in MongoDB Atlas

2. **OpenAI API Errors**
   - Verify your `OPENAI_API_KEY` is valid
   - Check your OpenAI account has sufficient credits
   - Ensure the API key has the correct permissions

3. **Module Import Errors**
   - Run `npm install` in both server and client directories
   - Check that all dependencies are properly installed

### Health Checks:
The system includes built-in health check tools:
- `mongo-health-check`: Check MongoDB connection status
- `mongo-reconnect`: Force reconnection if needed

## Performance Considerations

### MongoDB Cloud:
- Connection pooling is optimized for cloud workloads
- Timeouts are increased to handle potential network latency
- Compression reduces bandwidth usage

### OpenAI:
- Default timeout is 60 seconds for API calls
- Retry logic handles temporary API issues
- Model selection can be optimized for cost vs performance

## Future Enhancements

1. **Streaming Support**: Ready for real-time response streaming
2. **Model Switching**: Easy configuration for different OpenAI models
3. **Rate Limiting**: Built-in support for API rate limiting
4. **Caching**: Potential for response caching to reduce API calls
5. **Monitoring**: Enhanced logging and metrics collection

## Support

For issues or questions about the migration:
1. Check the troubleshooting section above
2. Review the environment configuration
3. Verify all dependencies are installed
4. Check the console logs for detailed error messages 