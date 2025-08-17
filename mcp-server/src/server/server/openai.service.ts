import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import * as dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class OpenAIService {
    private openai: OpenAI;
    private model: string;

    constructor() {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            throw new Error('OPENAI_API_KEY environment variable is required');
        }

        this.model = process.env.OPENAI_MODEL || 'gpt-5';
        this.openai = new OpenAI({
            apiKey: apiKey,
            maxRetries: 3,
            timeout: 60000, // 60 seconds timeout
        });
    }

    /**
     * Generate a response using OpenAI
     */
    async generateResponse(messages: Array<{ role: string; content: string }>): Promise<string> {
        try {
            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: messages as any,
                max_completion_tokens: 2000,
                stream: false,
            });

            return response.choices[0]?.message?.content || 'No response generated';
        } catch (error) {
            console.error('OpenAI API error:', error);
            throw new Error(`OpenAI API error: ${error.message}`);
        }
    }

    /**
     * Generate a response with streaming (for future use)
     */
    async generateStreamingResponse(messages: Array<{ role: string; content: string }>) {
        try {
            const stream = await this.openai.chat.completions.create({
                model: this.model,
                messages: messages as any,
                max_completion_tokens: 2000,
                stream: true,
            });

            return stream;
        } catch (error) {
            console.error('OpenAI streaming API error:', error);
            throw new Error(`OpenAI streaming API error: ${error.message}`);
        }
    }

    /**
     * Get the current model being used
     */
    getModel(): string {
        return this.model;
    }

    /**
     * Check if the service is properly configured
     */
    isConfigured(): boolean {
        return !!process.env.OPENAI_API_KEY;
    }
} 