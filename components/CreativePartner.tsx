import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, History, Loader2 } from 'lucide-react';
import { createCreativeChat } from '../services/geminiService';
import { getFormattedHistoryContext } from '../services/storageService';
import { ChatMessage } from '../types';

const CreativePartner: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat with history context on mount
    const historyContext = getFormattedHistoryContext();
    const chat = createCreativeChat(historyContext);
    setChatSession(chat);

    // Initial greeting
    setMessages([
      { role: 'model', text: "Hey! I'm your Creative Partner. I recall what you've been working on. How can we make your next video go viral?" }
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Fixed: sendMessage expects an object with message property
      const result = await chatSession.sendMessage({ message: userMsg.text });
      // Fixed: result.text is the direct string property for the response
      const responseText = result.text;
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "I had a bit of a brain freeze. Can you say that again?" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-4">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
            <Sparkles className="w-8 h-8 mr-3 text-purple-500" />
            Creative Partner
        </h1>
        <p className="text-slate-400">Chat with an AI that remembers your ideas, thumbnails, and viral research.</p>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg, idx) => (
                <div key={idx} className={`flex items-start ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'model' && (
                        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center mr-3 mt-1 shrink-0">
                            <Bot className="w-5 h-5 text-white" />
                        </div>
                    )}
                    <div className={`
                        max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed
                        ${msg.role === 'user' 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-slate-800 text-slate-200 rounded-tl-none'}
                    `}>
                        {msg.text}
                    </div>
                    {msg.role === 'user' && (
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center ml-3 mt-1 shrink-0">
                            <User className="w-5 h-5 text-slate-300" />
                        </div>
                    )}
                </div>
            ))}
            {isLoading && (
                 <div className="flex items-start justify-start">
                    <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center mr-3 mt-1 shrink-0">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-slate-800 rounded-2xl rounded-tl-none px-5 py-3">
                        <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950 border-t border-slate-800">
            <div className="relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask about your latest thumbnail, analyze an idea, or brainstorm titles..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-4 pr-12 py-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="absolute right-2 top-2 p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
            <div className="mt-2 flex items-center justify-center text-xs text-slate-500">
                <History className="w-3 h-3 mr-1" />
                <span>Memory Active: Storing session context locally</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CreativePartner;