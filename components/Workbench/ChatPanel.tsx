
import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage, MockIntent, GuideMessageType } from '../../types';
import { User, Bot, Headphones, Phone, ChevronDown, Layers, Send, Zap, AlertTriangle, ArrowRight, PlayCircle, Sparkles, AlertOctagon } from 'lucide-react';

interface ChatPanelProps {
  messages: ChatMessage[];
  mockIntents?: MockIntent[];
  onMockIntentClick: (intent: MockIntent) => void;
  onSendMessage: (text: string) => void;
  onJumpToGuide?: (guideId: string) => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ messages, mockIntents, onMockIntentClick, onSendMessage, onJumpToGuide }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Helper to render distinct icons based on message type
  const renderIndicator = (type: GuideMessageType, onClick: () => void) => {
      let icon = null;
      let style = '';
      let title = '';

      switch(type) {
          case GuideMessageType.COMPLAINT:
              icon = <AlertOctagon size={14} />;
              style = 'bg-red-50 text-red-500 border border-red-200 hover:bg-red-100 hover:border-red-300 animate-pulse';
              title = '投诉/风险预警';
              break;
          case GuideMessageType.INTENT:
              icon = <PlayCircle size={14} />;
              style = 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:border-blue-300';
              title = '业务意图触发';
              break;
          case GuideMessageType.GENERAL:
              icon = <Sparkles size={14} />;
              style = 'bg-teal-50 text-teal-600 border border-teal-200 hover:bg-teal-100 hover:border-teal-300';
              title = '通用/闲聊指引';
              break;
      }

      return (
          <div 
            onClick={onClick}
            className={`absolute -right-8 top-1/2 -translate-y-1/2 p-1.5 rounded-full cursor-pointer shadow-sm transition-all hover:scale-110 ${style}`}
            title={title}
          >
              {icon}
          </div>
      );
  };

  return (
    <div className="flex-1 bg-white flex flex-col min-h-0 h-full relative shadow-sm z-0">
      {/* Enhanced Header */}
      <div className="bg-white shrink-0 z-10 relative shadow-sm">
        {/* Top Status Bar */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <User size={20} />
              </div>
              <div>
                  <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-base">客户 (在线)</span>
                      <div className="flex items-center gap-1 px-1.5 py-0.5 bg-green-50 rounded text-[10px] text-green-600 font-medium border border-green-100">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                          通话中 00:42
                      </div>
                  </div>
              </div>
           </div>
           
           <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
               <Phone size={20} />
           </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
             <div className="bg-slate-100 p-4 rounded-full mb-3">
                <Bot size={32} className="text-slate-300" />
             </div>
             <p className="text-sm">等待客户接入...</p>
          </div>
        )}

        {messages.map((msg) => {
          const isAgent = msg.sender === 'agent';
          const isSystem = msg.sender === 'system';

          if (isSystem) {
             return (
                <div key={msg.id} className="flex flex-col items-center my-4 gap-1">
                    <div className="bg-slate-200 text-slate-600 text-[10px] px-3 py-1 rounded-full shadow-sm">
                        {msg.content}
                    </div>
                    
                    {/* System messages linked to Guide Cards */}
                    {msg.relatedGuideId && onJumpToGuide && (
                        <button 
                            onClick={() => onJumpToGuide(msg.relatedGuideId!)}
                            className="flex items-center gap-1 text-[10px] text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded cursor-pointer transition-colors mt-1"
                        >
                            <Zap size={10} fill="currentColor" /> 查看意图详情 <ArrowRight size={10} />
                        </button>
                    )}
                </div>
             )
          }

          return (
            <div
              key={msg.id}
              className={`flex w-full ${isAgent ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[80%] ${isAgent ? 'flex-row-reverse' : 'flex-row'} items-center gap-3`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${isAgent ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' : 'bg-white border text-slate-600'}`}>
                  {isAgent ? <Headphones size={16} /> : <User size={16} />}
                </div>
                
                <div className="relative group">
                    <div
                    className={`p-3.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
                        isAgent
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
                    }`}
                    >
                    {msg.content}
                    </div>
                    
                    {/* Linking Indicator for User Messages */}
                    {msg.relatedGuideId && msg.relatedGuideType && onJumpToGuide && (
                        renderIndicator(msg.relatedGuideType, () => onJumpToGuide(msg.relatedGuideId!))
                    )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Area + Mock Client Intents */}
      <div className="border-t bg-white shrink-0 z-10 relative">
        
        {/* Mock Client Toolbar */}
        {mockIntents && mockIntents.length > 0 && (
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center gap-3 overflow-x-auto custom-scrollbar">
                <span className="text-xs font-bold text-slate-400 shrink-0">模拟客户:</span>
                {mockIntents.map((intent, idx) => (
                    <button 
                        key={idx}
                        onClick={() => onMockIntentClick(intent)}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-slate-600 text-xs rounded-lg shadow-sm transition-all shrink-0 font-medium"
                    >
                        {intent.label}
                    </button>
                ))}
            </div>
        )}

        <div className="p-4">
          <div className="relative">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入消息 or 点击话术自动填充..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-shadow shadow-inner"
            />
            <button 
              onClick={handleSend}
              className="absolute right-2 top-2 p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-md transition-all"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;
