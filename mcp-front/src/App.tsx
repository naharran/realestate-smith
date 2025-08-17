import React from 'react';
import ChatInterface from './components/ChatInterface.js';
import { ChatProvider } from './context/ChatContext.js';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-xl font-semibold text-gray-800">AI Chat Assistant</h1>
        </div>
      </header>
      
      <main className="flex-1 overflow-hidden">
        <ChatProvider>
          <ChatInterface />
        </ChatProvider>
      </main>
      
      <footer className="bg-white border-t border-gray-200 py-3">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
          <p>© 2025 AI Chat Assistant. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;