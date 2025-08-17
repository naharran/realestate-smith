import { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { ClientService } from 'src/mongo-db/client/client.service';
import { OpenAIService } from '../openai.service';
import { z } from "zod";

export const loadToolsToRegistry = async (serverService: any, mongoClientService: ClientService, openaiService: OpenAIService) => {
  // Register find-apartment tool
  serverService.registerTool(
    "find-apartment",
    "Find a apartment by ID in MongoDB and provide data for the LLM to explain it",
    {
      type: "object",
      properties: {
        apartmentId: { type: "string", description: "The ID of the apartment to find" }
      },
      required: ["apartmentId"]
    },
    async (args) => {
      console.log("find-apartment tool called", args);
      const { apartmentId } = args;
      try {
        const db = mongoClientService.getDatabase("real_estate");
        const collection = db.collection("properties");
        
        const query = { "apartmentId": apartmentId };
        const results = await collection.find(query).toArray();
        
        let apartment = results.length > 0 ? results[0] : null;
        
        if (!apartment) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({ error: `No apartment found with ID: ${apartmentId}` })
              }
            ]
          };
        }
        
        const resultObj = {
          apartment: apartment,
        };
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(resultObj, null, 2)
            }
          ]
        };
      } catch (error) {
        console.error("Error finding shipment:", error);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ error: `Error finding shipment: ${error.message}` })
            }
          ]
        };
      }
    }
  );

  serverService.registerTool("create-property", "Create a new apartment in MongoDB", {
    type: "object",
    properties: {
      propertyId: { type: "string", description: "The ID of the apartment to create" },
      address: { type: "string", description: "The address of the apartment" },
      price: { type: "number", description: "The price of the apartment" },
      available: { type: "boolean", description: "Whether the apartment is available" },
      rooms: { type: "number", description: "The number of rooms in the apartment" },
      floor: { type: "number", description: "The floor of the apartment" },
      areaSqm: { type: "number", description: "The area of the apartment" },
      creditScoreRequired: { type: "number", description: "The credit score required for the apartment" },
      contact: {
        type: "object",
        properties: {
          agentName: { type: "string", description: "The name of the agent" },
          phone: { type: "string", description: "The phone number of the contact" }
        },
        required: ["agentName", "phone"]
      }
    },
    required: ["propertyId", "address", "price", "available", "rooms", "floor", "areaSqm", "creditScoreRequired", "contact"]
  }, async (args) => {
    console.log("create-property tool called", args);
    console.log("Args type:", typeof args);
    console.log("Args keys:", Object.keys(args || {}));
    
    try {
      const db = mongoClientService.getDatabase("real_estate");
      const collection = db.collection("properties");
      const result = await collection.insertOne(args);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ message: "Property created successfully", propertyId: result.insertedId })
          }
        ]
      };
    } catch (error) {
      console.error("Error creating property:", error);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ error: `Error creating property: ${error.message}` })
          }
        ]
      };
    }
  });

  // Register list-mongo-databases tool
  serverService.registerTool(
    "list-mongo-databases",
    "List all available databases in MongoDB",
    {},
    async () => {
      try {
        const adminDb = mongoClientService.getClient().db().admin();
        const result = await adminDb.listDatabases();
        const dbList = result.databases.map(db => db.name);
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(dbList, null, 2)
            }
          ]
        };
      } catch (error) {
        console.error("Error listing MongoDB databases:", error);
        return {
          content: [
            {
              type: "text",
              text: `Error listing MongoDB databases: ${error.message}`
            }
          ]
        };
      }
    }
  );

  // Register list-mongo-collections tool
  serverService.registerTool(
    "list-mongo-collections",
    "List all collections in a MongoDB database",
    {
      database: z.string().describe("The name of the database to list collections from")
    },
    async ({ database }) => {
      try {
        const db = mongoClientService.getDatabase(database);
        const collections = await db.listCollections().toArray();
        const collectionList = collections.map(collection => collection.name);
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(collectionList, null, 2)
            }
          ]
        };
      } catch (error) {
        console.error(`Error listing collections in ${database}:`, error);
        return {
          content: [
            {
              type: "text",
              text: `Error listing collections in ${database}: ${error.message}`
            }
          ]
        };
      }
    }
  );
};