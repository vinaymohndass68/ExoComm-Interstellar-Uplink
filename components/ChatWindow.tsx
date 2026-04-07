import React, { useRef, useEffect } from 'react';
import { Message, AlienPersona } from '../types';
import ReactMarkdown from 'react-markdown';

interface ChatWindowProps {
  messages: Message[];
  alien: AlienPersona;
  isTyping: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, alien, isTyping }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const getBorderColor = (color: string) => {
    switch (color) {
      case 'red': return 'border-red-500/50 text-red-100';
      case 'purple': return 'border-purple-500/50 text-purple-100';
      case 'green': return 'border-green-500/50 text-green-100';
      case 'yellow': return 'border-yellow-500/50 text-yellow-100';
      case 'pink': return 'border-pink-500/50 text-pink-100';
      default: return 'border-cyan-500/50 text-cyan-100';
    }
  };
  
  const getBgColor = (color: string) => {
    switch (color) {
      case 'red': return 'bg-red-950/40';
      case 'purple': return 'bg-purple-950/40';
      case 'green': return 'bg-green-950/40';
      case 'yellow': return 'bg-yellow-950/40';
      case 'pink': return 'bg-pink-950/40';
      default: return 'bg-cyan-950/40';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6 relative">
      {/* Messages */}
      {messages.map((msg) => {
        const isUser = msg.role === 'user';
        return (
          <div 
            key={msg.id} 
            className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`
                max-w-[85%] md:max-w-[70%] p-4 border backdrop-blur-sm
                ${isUser 
                  ? 'border-slate-600 bg-slate-900/60 rounded-tl-lg rounded-tr-lg rounded-bl-lg' 
                  : `${getBorderColor(alien.primaryColor)} ${getBgColor(alien.primaryColor)} rounded-tr-lg rounded-br-lg rounded-bl-lg shadow-[0_0_10px_rgba(0,0,0,0.5)]`
                }
              `}
            >
              <div className="flex items-center gap-2 mb-2 opacity-50 text-xs font-mono uppercase">
                <span>{isUser ? 'TERRA-ORIGIN' : `SIGNAL: ${alien.species}`}</span>
                <span>//</span>
                <span>{msg.timestamp.toLocaleTimeString()}</span>
              </div>
              <div className="prose prose-invert prose-p:my-0 prose-headings:my-1 text-sm md:text-base font-light">
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            </div>
          </div>
        );
      })}

      {/* Typing Indicator */}
      {isTyping && (
        <div className="flex justify-start animate-pulse">
           <div className={`
              p-4 border border-dashed rounded-tr-lg rounded-br-lg rounded-bl-lg backdrop-blur-sm
              ${getBorderColor(alien.primaryColor)} ${getBgColor(alien.primaryColor)}
            `}>
            <span className="font-mono text-xs animate-pulse">DECODING INCOMING STREAM...</span>
           </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
};

export default ChatWindow;