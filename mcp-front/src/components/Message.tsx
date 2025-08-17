import React from 'react';
import { Message as MessageType } from '../types/chat.js';
import { UserCircle } from 'lucide-react';

interface MessageProps {
  message: MessageType;
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <div 
      className={`flex items-start animate-fadeIn ${isUser ? 'justify-end' : 'justify-start'}`}
      style={{
        animationDuration: '0.3s',
        animationFillMode: 'forwards'
      }}
    >
      {!isUser && (
        <div className="flex-shrink-0 mr-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
            <span className="text-xs font-medium">AI</span>
          </div>
        </div>
      )}
      
      <div 
        className={`
          max-w-[80%] md:max-w-[70%] rounded-lg px-4 py-3 
          ${isUser 
            ? 'bg-blue-500 text-white rounded-tr-none' 
            : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
          }
        `}
      >
        <div className="text-sm md:text-base whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
      
      {isUser && (
        <div className="flex-shrink-0 ml-3">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
            <UserCircle size={20} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Message;