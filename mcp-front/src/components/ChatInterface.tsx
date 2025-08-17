import React, { useEffect, useRef } from 'react';
import MessageList from './MessageList.js';
import ChatInput from './ChatInput.js';
import { useChat } from '../context/ChatContext.js';

const ChatInterface: React.FC = () => {
  const { messages } = useChat();
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  return (
    <div className="max-w-5xl mx-auto h-full flex flex-col px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex-1 overflow-y-auto mb-4 pr-2 custom-scrollbar">
        <MessageList />
        <div ref={endOfMessagesRef} />
      </div>
      <div className="border-t border-gray-200 pt-4">
        <ChatInput />
      </div>
    </div>
  );
};

export default ChatInterface;