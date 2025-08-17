import React from 'react';

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-start">
      <div className="flex-shrink-0 mr-3">
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
          <span className="text-xs font-medium">AI</span>
        </div>
      </div>
      
      <div className="bg-white border border-gray-200 text-gray-800 rounded-lg rounded-tl-none shadow-sm px-4 py-3 max-w-[80%] md:max-w-[70%]">
        <div className="flex space-x-1.5">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;