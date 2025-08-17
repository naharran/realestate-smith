import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useChat } from '../context/ChatContext.js';

const ChatInput: React.FC = () => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { sendMessage, isAiTyping } = useChat();

  // Auto-resize textarea based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isAiTyping) {
      sendMessage(input);
      setInput('');
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative rounded-lg border border-gray-300 bg-white shadow-sm overflow-hidden focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all duration-200">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          rows={1}
          disabled={isAiTyping}
          className="block w-full resize-none border-0 bg-transparent py-3 px-4 pr-14 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 custom-scrollbar"
        />
        <div className="absolute inset-y-0 right-0 flex py-1.5 pr-2">
          <button
            type="submit"
            disabled={!input.trim() || isAiTyping}
            className={`inline-flex items-center rounded-full p-2 transition-colors duration-200 ${
              input.trim() && !isAiTyping
                ? 'text-blue-500 hover:bg-blue-100'
                : 'text-gray-400'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-gray-500 text-right">
        Press Enter to send, Shift+Enter for new line
      </p>
    </form>
  );
};

export default ChatInput;