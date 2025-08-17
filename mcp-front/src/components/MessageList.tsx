import React from 'react';
import Message from './Message.js';
import { useChat } from '../context/ChatContext.js';
import TypingIndicator from './TypingIndicator.js';

const MessageList: React.FC = () => {
  const { messages, isAiTyping, error } = useChat();

  if (error) {
    return (
      <div className="py-12 px-4 text-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  // If there are no messages, show a welcome message
  if (messages.length === 0) {
    return (
      <div className="py-12 px-4 text-center">
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Welcome to AI Chat</h2>
        <p className="text-gray-500 max-w-md mx-auto">
          Start a conversation by typing a message below. I'm here to help answer your questions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {messages.map((message) => (
        <Message 
          key={message.id} 
          message={message} 
        />
      ))}
      {isAiTyping && <TypingIndicator />}
    </div>
  );
};

export default MessageList;