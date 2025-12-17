import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, Sparkles, Loader2, ChevronRight } from 'lucide-react';
import { getGeminiRecommendation } from '../services/geminiService';
import { ChatMessage, Product } from '../types';
import { MOCK_PRODUCTS } from '../constants';

interface OtakuAssistantProps {
  onAddToCart: (product: Product) => void;
}

const OtakuAssistant: React.FC<OtakuAssistantProps> = ({ onAddToCart }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'init', role: 'model', text: "Konnichiwa! I'm Neko-chan 🐱. Looking for something specifically cool? Ask me!" }
  ]);
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    // Keep last 6 messages for context
    const history = messages.slice(-6).map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`);
    
    const response = await getGeminiRecommendation(userMsg.text, history);
    
    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: response.reply,
      relatedProductIds: response.recommendedIds
    };

    setMessages(prev => [...prev, botMsg]);
    setIsThinking(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Helper to find products
  const getProductsByIds = (ids: number[]) => {
    return MOCK_PRODUCTS.filter(p => ids.includes(p.id));
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-30 p-4 rounded-full shadow-xl shadow-primary-300/50 bg-gradient-to-r from-primary-500 to-violet-600 text-white hover:scale-110 transition-transform duration-300 ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
      >
        <MessageSquare size={28} fill="currentColor" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-200 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </span>
      </button>

      {/* Chat Interface */}
      <div 
        className={`fixed bottom-6 right-6 z-40 w-[90vw] md:w-[400px] h-[600px] max-h-[80vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-primary-100 transition-all duration-300 origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-violet-600 p-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
                <Bot size={24} />
            </div>
            <div>
                <h3 className="font-display font-bold text-lg">Otaku Assistant</h3>
                <div className="flex items-center gap-1.5 opacity-90 text-xs">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    Online
                </div>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div 
                className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary-600 text-white rounded-br-none' 
                    : 'bg-white text-gray-700 border border-gray-100 rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>

              {/* Recommended Products Carousel within Chat */}
              {msg.relatedProductIds && msg.relatedProductIds.length > 0 && (
                <div className="mt-2 w-full max-w-[90%] space-y-2">
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Suggested items</div>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {getProductsByIds(msg.relatedProductIds).map(prod => (
                            <div key={prod.id} className="min-w-[140px] w-[140px] bg-white rounded-xl p-2 border border-gray-200 shadow-sm flex flex-col">
                                <img src={prod.image} alt={prod.name} className="w-full h-24 object-cover rounded-lg mb-2 bg-gray-100" />
                                <div className="text-xs font-bold text-gray-800 line-clamp-1">{prod.name}</div>
                                <div className="text-xs text-primary-600 font-bold mb-2">${prod.price}</div>
                                <button 
                                    onClick={() => onAddToCart(prod)}
                                    className="mt-auto w-full bg-gray-900 hover:bg-black text-white text-[10px] py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1"
                                >
                                    Add <ChevronRight size={10} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
              )}
            </div>
          ))}
          {isThinking && (
             <div className="flex items-start">
                <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-2 text-gray-400 text-sm">
                    <Loader2 size={16} className="animate-spin text-primary-500" />
                    Thinking...
                </div>
             </div>
          )}
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-gray-100">
          <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-primary-400 transition-all">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask for recommendations..." 
              className="flex-1 bg-transparent border-none focus:outline-none text-sm text-gray-800 placeholder:text-gray-400"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isThinking}
              className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:hover:bg-primary-600 transition-all"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default OtakuAssistant;
