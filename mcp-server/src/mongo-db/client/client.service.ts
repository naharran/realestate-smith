import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { MongoClient, ServerApiVersion } from 'mongodb';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

@Injectable()
export class ClientService implements OnModuleInit, OnModuleDestroy {
    private MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
    private mongoClient: MongoClient;
    private isConnected = false;

    constructor() {
        console.log(`Initializing MongoDB client with URI: ${this.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);    
        this.mongoClient = new MongoClient(this.MONGODB_URI);
    }

    async onModuleInit() {
        await this.connect();
    }

    async onModuleDestroy() {
        await this.disconnect();
    }

    /**
     * Connect to MongoDB
     */
    async connect(): Promise<void> {
        if (this.isConnected) {
            return;
        }

        try {
            console.log('Connecting to MongoDB...');
            await this.mongoClient.connect();
            this.isConnected = true;
            
            // Test the connection with ping
            await this.mongoClient.db("admin").command({ ping: 1 });
            console.log('Successfully connected to MongoDB!');
            
        } catch (error) {
            console.error('Failed to connect to MongoDB:', error.message);
            this.isConnected = false;
            throw error;
        }
    }

    /**
     * Disconnect from MongoDB
     */
    async disconnect(): Promise<void> {
        if (this.mongoClient && this.isConnected) {
            try {
                await this.mongoClient.close();
                this.isConnected = false;
                console.log('MongoDB connection closed');
            } catch (error) {
                console.error('Error closing MongoDB connection:', error);
            }
        }
    }

    /**
     * Get the MongoDB client instance
     */
    getClient(): MongoClient {
        if (!this.isConnected) {
            throw new Error('MongoDB client is not connected. Call connect() first.');
        }
        return this.mongoClient;
    }

    /**
     * Get a database instance
     */
    getDatabase(dbName: string) {
        if (!this.isConnected) {
            throw new Error('MongoDB client is not connected. Call connect() first.');
        }
        return this.mongoClient.db(dbName);
    }

    /**
     * Check if the connection is healthy
     */
    async isHealthy(): Promise<boolean> {
        try {
            if (!this.isConnected) {
                return false;
            }
            await this.mongoClient.db("admin").command({ ping: 1 });
            return true;
        } catch (error) {
            console.error('MongoDB health check failed:', error);
            this.isConnected = false;
            return false;
        }
    }

    /**
     * Get connection status
     */
    getConnectionStatus(): { isConnected: boolean; uri: string } {
        return {
            isConnected: this.isConnected,
            uri: this.MONGODB_URI
        };
    }

    /**
     * Reconnect if connection is lost
     */
    async reconnect(): Promise<void> {
        if (this.isConnected) {
            return;
        }
        
        try {
            await this.disconnect();
            await this.connect();
        } catch (error) {
            console.error('Failed to reconnect to MongoDB:', error);
            throw error;
        }
    }
}
