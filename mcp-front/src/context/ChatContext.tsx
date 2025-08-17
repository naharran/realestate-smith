import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Message } from '../types/chat.js';
import { v4 as uuidv4 } from '../utils/uuid.js';
import { useSSE } from '../hooks/useSSE.js';

interface ChatContextType {
  messages: Message[];
  isAiTyping: boolean;
  error: string | null;
  sendMessage: (content: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = (): ChatContextType => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const { messages: sseMessages, isAiTyping, error, chatId } = useSSE();
  const [allMessages, setAllMessages] = useState<Message[]>([]);

  // Combine local and SSE messages
  useEffect(() => {
    setAllMessages([...localMessages, ...sseMessages]);
  }, [localMessages, sseMessages]);

  // Load messages from localStorage on component mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('chatMessages');
    if (savedMessages) {
      try {
        setLocalMessages(JSON.parse(savedMessages));
      } catch (error) {
        console.error('Failed to parse saved messages:', error);
      }
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('chatMessages', JSON.stringify(allMessages));
  }, [allMessages]);

  const sendMessage = async (content: string) => {
    const userMessage: Message = {
      id: uuidv4(),
      content,
      role: 'user',
      timestamp: new Date().toISOString(),
    };
    
    setLocalMessages((prev) => [...prev, userMessage]);

    try {
      await fetch('http://localhost:3000/process-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: content,
          id: chatId
        }),
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <ChatContext.Provider value={{ messages: allMessages, isAiTyping, error, sendMessage }}>
      {children}
    </ChatContext.Provider>
  );
};