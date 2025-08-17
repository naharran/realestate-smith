import { useState, useEffect } from 'react';
import axios from 'axios';
import { Message } from '../types/chat.js';
import { v4 as uuidv4 } from '../utils/uuid.js';
import { set } from 'zod';

interface UseSSEReturn {
  messages: Message[];
  isAiTyping: boolean;
  error: string | null;
   chatId: string | null;
}

export const useSSE = (): UseSSEReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatId, setStreamId] = useState<string | null>(null);

  useEffect(() => {
    let eventSource: EventSource | null = null;
    
    const initializeSSE = async () => {
      try {
        setIsAiTyping(true);
        
        // Get stream ID
        const response = await axios.get('http://localhost:3000/process-message', {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        const { streamId } = response.data;
        if (!streamId) {
          throw new Error('Stream ID not received from server');
        }
        setStreamId(streamId);
        // Create EventSource
        eventSource = new EventSource(`http://localhost:3000/sse/${streamId}`);
        setIsAiTyping(false);
        let accumulatedContent = '';

        eventSource.onmessage = (event) => {
          const data = event.data;
          accumulatedContent += data;

          setMessages((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (lastMessage?.role === 'assistant') {
              return prev.map((msg) =>
                msg.id === lastMessage.id
                  ? { ...msg, content: accumulatedContent }
                  : msg
              );
            } else {
              return [...prev, {
                id: uuidv4(),
                content: accumulatedContent,
                role: 'assistant',
                timestamp: new Date().toISOString(),
              }];
            }
          });
        };

        eventSource.onerror = (error) => {
          console.error('SSE Error:', error);
          setError('Connection error. Please refresh the page.');
          setIsAiTyping(false);
          eventSource?.close();
        };

        eventSource.addEventListener('done', () => {
          setIsAiTyping(false);
          eventSource?.close();
        });

      } catch (error) {
        console.error('Failed to initialize SSE:', error);
        setError('Failed to connect to the server. Please try again later.');
        setIsAiTyping(false);
      }
    };

    initializeSSE();

    return () => {
      eventSource?.close();
    };
  }, []);

  return { messages, isAiTyping, error, chatId };
};