#!/bin/bash

# Test script for the MCP Client processQuery endpoint

echo "Testing MCP Client processQuery endpoint..."
echo "=========================================="

# Test 1: Simple query
echo "Test 1: Simple query"
curl -X POST http://localhost:3000/query \
  -H "Content-Type: application/json" \
  -d '{"query": "Hello, how are you?"}' \
  | jq '.'

echo -e "\n"

# Test 2: Query that might trigger a tool
echo "Test 2: Query that might trigger a tool"
curl -X POST http://localhost:3000/query \
  -H "Content-Type: application/json" \
  -d '{"query": "Find apartment with ID 12345"}' \
  | jq '.'

echo -e "\n"

# Test 3: Another tool query
echo "Test 3: Another tool query"
curl -X POST http://localhost:3000/query \
  -H "Content-Type: application/json" \
  -d '{"query": "Can you help me find a property?"}' \
  | jq '.'

echo -e "\n"
echo "Testing complete!" 