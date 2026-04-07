import React, { useState, useEffect, useRef } from 'react';
import Starfield from './components/Starfield';
import Button from './components/Button';
import ChatWindow from './components/ChatWindow';
import { ALIEN_PERSONAS } from './constants';
import { AlienPersona, ConnectionStatus, Message } from './types';
import { startAlienChat, sendMessageToAlien } from './services/geminiService';
import { nanoid } from 'nanoid';

// Icons
const SignalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12h.008v.008H4.5V12Zm.008 2.146a3 3 0 1 1 .003 6h-.003a3 3 0 0 1 0-6Zm11.25-1.5h.008v.008h-.008V12.646Zm-.008 2.146a3 3 0 1 1 .003 6h-.003a3 3 0 0 1 0-6Zm-9 2.146h.008v.008H12v-.008Zm1.5-1.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z" />
  </svg>
);

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
  </svg>
);

const App: React.FC = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [selectedAlien, setSelectedAlien] = useState<AlienPersona | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleConnect = async (alien: AlienPersona) => {
    setSelectedAlien(alien);
    setStatus(ConnectionStatus.CONNECTING);
    setMessages([]);

    // Simulate connection delay for effect
    setTimeout(() => {
      try {
        startAlienChat(alien);
        setStatus(ConnectionStatus.CONNECTED);
        
        // Add initial greeting from Alien
        const greetingMsg: Message = {
          id: nanoid(),
          role: 'model',
          text: alien.greeting,
          timestamp: new Date(),
        };
        setMessages([greetingMsg]);
      } catch (error) {
        console.error(error);
        setStatus(ConnectionStatus.ERROR);
      }
    }, 2000);
  };

  const handleDisconnect = () => {
    setStatus(ConnectionStatus.DISCONNECTED);
    setSelectedAlien(null);
    setMessages([]);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || status !== ConnectionStatus.CONNECTED) return;

    const userMsg: Message = {
      id: nanoid(),
      role: 'user',
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Create a placeholder for the incoming stream
    const responseId = nanoid();
    let accumulatedText = "";
    
    // Add placeholder message
    const initialResponseMsg: Message = {
        id: responseId,
        role: 'model',
        text: '',
        timestamp: new Date(),
        isStreaming: true
    };
    
    setMessages(prev => [...prev, initialResponseMsg]);

    try {
        const stream = sendMessageToAlien(userMsg.text);
        
        for await (const chunk of stream) {
            accumulatedText += chunk;
            
            // Update the last message with new accumulated text
            setMessages(prev => prev.map(msg => 
                msg.id === responseId 
                ? { ...msg, text: accumulatedText }
                : msg
            ));
        }
    } catch (err) {
        console.error("Stream error", err);
    } finally {
        setIsTyping(false);
        setMessages(prev => prev.map(msg => 
            msg.id === responseId 
            ? { ...msg, isStreaming: false }
            : msg
        ));
        // Focus back on input
        setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  return (
    <div className="relative w-full h-screen flex flex-col">
      <Starfield />

      {/* Header */}
      <header className="flex-none p-4 md:p-6 border-b border-white/10 bg-black/50 backdrop-blur-md z-10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className={`p-2 border rounded-full animate-pulse ${status === ConnectionStatus.CONNECTED ? 'border-green-500 bg-green-500/20 text-green-500' : 'border-slate-500 text-slate-500'}`}>
            <SignalIcon />
          </div>
          <div>
            <h1 className="font-display text-2xl tracking-wider text-white">EXO<span className="text-cyan-400">COMM</span></h1>
            <p className="font-mono text-xs text-slate-400 uppercase tracking-widest">
              {status === ConnectionStatus.CONNECTED ? `UPLINK ESTABLISHED :: ${selectedAlien?.name.toUpperCase()}` : 'WAITING FOR SIGNAL'}
            </p>
          </div>
        </div>
        
        {status === ConnectionStatus.CONNECTED && (
             <Button variant="danger" onClick={handleDisconnect} className="hidden md:block">
                Terminate Link
             </Button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden relative z-10">
        
        {/* Connection Screen (Alien Selector) */}
        {status === ConnectionStatus.DISCONNECTED && (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-4xl w-full">
              <h2 className="text-center font-display text-3xl mb-8 text-cyan-100/80">SELECT TRANSMISSION FREQUENCY</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {ALIEN_PERSONAS.map((alien) => {
                  // Determine border color dynamically
                  let borderColor = 'border-cyan-500';
                  if (alien.primaryColor === 'red') borderColor = 'border-red-500';
                  else if (alien.primaryColor === 'purple') borderColor = 'border-purple-500';
                  else if (alien.primaryColor === 'green') borderColor = 'border-green-500';
                  else if (alien.primaryColor === 'yellow') borderColor = 'border-yellow-500';
                  else if (alien.primaryColor === 'pink') borderColor = 'border-pink-500';

                  return (
                    <div 
                      key={alien.id}
                      onClick={() => handleConnect(alien)}
                      className="group relative border border-slate-700 bg-slate-900/40 hover:bg-slate-800/60 p-6 rounded-lg cursor-pointer transition-all duration-300 hover:border-cyan-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                    >
                       <div className="flex items-start gap-4">
                          <div className={`w-16 h-16 rounded-full border-2 overflow-hidden bg-black shrink-0 ${borderColor}`}>
                              <img src={alien.avatarUrl} alt={alien.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                          </div>
                          <div>
                              <h3 className="font-display text-xl mb-1">{alien.name}</h3>
                              <p className="font-mono text-xs text-slate-400 mb-2 uppercase tracking-widest">{alien.species}</p>
                              <p className="text-sm text-slate-300 font-light leading-relaxed">{alien.description}</p>
                          </div>
                       </div>
                       <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <span className="font-mono text-[10px] uppercase text-cyan-400 border border-cyan-400 px-1">Connect</span>
                       </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Connecting Screen */}
        {status === ConnectionStatus.CONNECTING && (
          <div className="w-full h-full flex flex-col items-center justify-center">
             <div className="font-mono text-cyan-400 text-xl animate-pulse">ESTABLISHING QUANTUM TUNNEL...</div>
             <div className="w-64 h-1 bg-slate-800 mt-4 overflow-hidden rounded-full">
                <div className="h-full bg-cyan-500 animate-[pulse-glow_1s_infinite] w-full origin-left scale-x-0 transition-transform duration-[2000ms] ease-out" style={{ transform: 'scaleX(1)' }}></div>
             </div>
          </div>
        )}

        {/* Active Chat */}
        {status === ConnectionStatus.CONNECTED && selectedAlien && (
          <div className="w-full h-full flex flex-col max-w-4xl mx-auto border-x border-white/5 bg-black/20">
             <ChatWindow 
                messages={messages} 
                alien={selectedAlien} 
                isTyping={isTyping} 
             />
             
             {/* Input Area */}
             <div className="p-4 md:p-6 bg-black/60 backdrop-blur-xl border-t border-white/10">
                <form onSubmit={handleSendMessage} className="flex gap-4 relative">
                   <div className="flex-1 relative">
                       <input
                          ref={inputRef}
                          type="text"
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder="Type your transmission..."
                          className={`w-full bg-slate-900/50 border border-slate-700 rounded-md py-4 px-4 pr-12 text-white font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all`}
                          autoFocus
                       />
                       <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-600 pointer-events-none hidden md:block">
                          SECURE CHANCE: 99.9%
                       </div>
                   </div>
                   <Button type="submit" disabled={!inputValue.trim() || isTyping} glow={!!inputValue.trim()}>
                      <div className="hidden md:block">Transmit</div>
                      <div className="md:hidden"><SendIcon /></div>
                   </Button>
                </form>
             </div>
          </div>
        )}
      </main>
      
      {/* Mobile Disconnect Floating Button */}
      {status === ConnectionStatus.CONNECTED && (
          <button 
            onClick={handleDisconnect}
            className="md:hidden fixed top-4 right-4 z-50 text-red-500 p-2 border border-red-500 bg-black rounded-full"
          >
            <span className="sr-only">Disconnect</span>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
      )}

      {/* Decorative Overlay Info */}
      <div className="fixed bottom-2 left-2 text-[10px] font-mono text-slate-700 pointer-events-none z-0 hidden md:block">
         SYS.VER.4.0.2 // QUANTUM_ENTANGLEMENT_ACTIVE
      </div>
    </div>
  );
};

export default App;