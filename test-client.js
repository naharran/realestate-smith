const { spawn } = require('child_process');
const { McpClient } = require('@modelcontextprotocol/sdk/dist/cjs/client');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/dist/cjs/stdio');

const proc = spawn('node', ['dist/mcp-mongo-server.js'], {
  stdio: ['pipe', 'pipe', 'inherit']
});

const transport = new StdioClientTransport({
  input: proc.stdout,
  output: proc.stdin
});

const client = new McpClient(transport);

(async () => {
  await client.connect();

  await client.initialize({
    client: { name: 'TestClient', version: '1.0.0' },
    capabilities: { tools: {} }
  });

  const result = await client.callTool({
    name: 'queryMongo',
    arguments: {
      prompt: 'Find shipments not fulfilled in the last 24 hours'
    }
  });

  console.log('🟢 Result from server:\n', result.content?.[0]?.text);

  await client.shutdown();
})();
