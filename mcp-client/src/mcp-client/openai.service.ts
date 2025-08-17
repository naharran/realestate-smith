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
     * Generate a response using OpenAI with function calling support
     */
    async generateResponseWithFunctions(
        messages: Array<{ role: string; content: string }>,
        tools: any[],
        toolChoice?: 'auto' | 'none'
    ): Promise<{ content: string | null; functionCall: any | null }> {
        try {
            console.log('tools', tools);
            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: messages as any,
                tools: tools,
                tool_choice: toolChoice || 'auto',
                max_completion_tokens: 2000,
                stream: false,
            });

            const choice = response.choices[0];
            const message = choice?.message;

            if (message?.tool_calls && message.tool_calls.length > 0) {
                // Return function call information
                return {
                    content: null,
                    functionCall: {
                        name: message.tool_calls[0].function.name,
                        arguments: message.tool_calls[0].function.arguments,
                        callId: message.tool_calls[0].id
                    }
                };
            }

            return {
                content: message?.content || 'No response generated',
                functionCall: null
            };
        } catch (error) {
            console.error('OpenAI API error:', error);
            throw new Error(`OpenAI API error: ${error.message}`);
        }
    }

    /**
     * Generate a response using OpenAI (legacy method)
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