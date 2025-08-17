 ## start  docker file 
 docker build -t local-llama3 .
docker run -d -p 11434:11434 --name llama3 local-llama3

## start the mcp server
  npx tsx mcp-mongo-server.ts   