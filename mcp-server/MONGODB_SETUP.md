# MongoDB Setup Guide for MCP Server

## Overview
This guide explains how MongoDB is integrated into your MCP Server and how to set it up properly.

## Current Implementation

### Architecture
- **MongoDB Client Service**: Manages MongoDB connections with connection pooling
- **Tools Integration**: MongoDB operations are exposed through MCP tools
- **Connection Management**: Automatic connection handling with retry logic and health checks

### Available Tools
1. **`find-shipment`** - Find shipments by ID in the fulfillment database
2. **`list-mongo-databases`** - List all available MongoDB databases
3. **`list-mongo-collections`** - List collections in a specific database
4. **`mongo-health-check`** - Check MongoDB connection health
5. **`mongo-reconnect`** - Force reconnection to MongoDB

## Setup Instructions

### 1. Install Dependencies
```bash
cd mcp-server
npm install
```

### 2. Environment Configuration
Create a `.env` file in the `mcp-server` directory:

```bash
# Copy the example configuration
cp mongo-config.example.txt .env

# Edit the .env file with your MongoDB URI
nano .env
```

### 3. MongoDB URI Examples

#### Local MongoDB (Default)
```
MONGODB_URI=mongodb://localhost:27017
```

#### MongoDB with Authentication
```
MONGODB_URI=mongodb://username:password@localhost:27017
```

#### MongoDB Atlas (Cloud)
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
```

#### MongoDB with Options
```
MONGODB_URI=mongodb://localhost:27017/?retryWrites=true&w=majority
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:

#### macOS (using Homebrew)
```bash
brew services start mongodb-community
```

#### Ubuntu/Debian
```bash
sudo systemctl start mongod
```

#### Windows
```bash
net start MongoDB
```

### 5. Test the Connection
Start your MCP server:
```bash
npm run start:dev
```

You should see:
```
✅ Successfully connected to MongoDB
✅ MongoDB connection verified with ping
MCP Server tools loaded and ready
```

## Database Structure

### Expected Collections
The server expects a `fulfillment` database with a `shipments` collection:

```javascript
// Database: fulfillment
// Collection: shipments
{
  "shortShipmentId": "SHIP123",
  "historyLog": [
    { "value": "Shipment created" },
    { "value": "In transit" },
    { "value": "Delivered" }
  ],
  // ... other shipment fields
}
```

## Troubleshooting

### Connection Issues
1. **Check MongoDB Status**: Ensure MongoDB service is running
2. **Verify URI**: Check your `MONGODB_URI` in the `.env` file
3. **Network Issues**: For remote MongoDB, check firewall and network access
4. **Authentication**: Verify username/password if using authentication

### Common Error Messages
- `"MongoDB connection is not healthy"` - Connection lost, try reconnecting
- `"Failed to connect to MongoDB"` - Check URI and MongoDB service
- `"Tool not found"` - Tools not loaded properly

### Health Check Commands
Use the `mongo-health-check` tool to diagnose connection issues:
```bash
# This will return connection status and health information
```

## Performance Optimization

### Connection Pooling
- **Max Pool Size**: 10 connections
- **Min Pool Size**: 2 connections
- **Idle Timeout**: 30 seconds
- **Connection Timeout**: 10 seconds

### Best Practices
1. **Reuse Connections**: Don't open/close connections for each operation
2. **Health Monitoring**: Regular health checks prevent stale connections
3. **Error Handling**: Automatic reconnection on connection loss
4. **Resource Cleanup**: Proper cleanup on application shutdown

## Monitoring and Logging

### Log Levels
- **Info**: Connection success, tool operations
- **Warning**: Connection retries, health check failures
- **Error**: Connection failures, operation errors

### Health Metrics
- Connection status
- Connection pool usage
- Response times
- Error rates

## Security Considerations

### Environment Variables
- Never commit `.env` files to version control
- Use strong passwords for production databases
- Consider using secrets management for production

### Network Security
- Use VPN for remote MongoDB access
- Implement proper firewall rules
- Consider MongoDB Atlas for managed security

## Development vs Production

### Development
- Local MongoDB instance
- Basic authentication (if any)
- Connection pooling disabled for debugging

### Production
- Managed MongoDB service (Atlas, etc.)
- Strong authentication
- Connection pooling enabled
- Monitoring and alerting
- Backup and recovery procedures 