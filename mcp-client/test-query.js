#!/usr/bin/env node

// Test script for the MCP Client processQuery endpoint
const http = require('http');

const BASE_URL = 'http://localhost:3000';

async function testQuery(query) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ query });
    
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/query',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse response', raw: data });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('Testing MCP Client processQuery endpoint...');
  console.log('==========================================\n');

  try {
    // Test 1: Simple query
    console.log('Test 1: Simple query');
    const result1 = await testQuery('Hello, how are you?');
    console.log(JSON.stringify(result1, null, 2));
    console.log('');

    // Test 2: Query that might trigger a tool
    console.log('Test 2: Query that might trigger a tool');
    const result2 = await testQuery('Find apartment with ID 12345');
    console.log(JSON.stringify(result2, null, 2));
    console.log('');

    // Test 3: Another tool query
    console.log('Test 3: Another tool query');
    const result3 = await testQuery('Can you help me find a property?');
    console.log(JSON.stringify(result3, null, 2));
    console.log('');

    console.log('Testing complete!');
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

// Run the tests
runTests(); 