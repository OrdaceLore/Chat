import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, ChevronLeft, MoreVertical, RefreshCw } from 'lucide-react';
import { Message } from '../types';
import { getConversation, sendMessage } from '../services/storageService';
import { generateSmartReplies, summarizeChat } from '../services/geminiService';

interface ChatWindowProps {
  currentUserId: string;
  targetUserId: string;
  onBack: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  currentUserId,
  targetUserId,
  onBack,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = () => {
    const msgs = getConversation(currentUserId, targetUserId);
    // Only update if length changes to prevent jitters, or deep compare in real app
    setMessages((prev) => {
        if (prev.length !== msgs.length) return msgs;
        return prev;
    });
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId, targetUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  // When opening chat or receiving new message from other user, maybe generate suggestions?
  // For now, user triggers it manually to save tokens.

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    sendMessage(currentUserId, targetUserId, text.trim());
    setInputText('');
    setSmartReplies([]); // Clear suggestions after sending
    setSummary(null); // Clear summary
    loadMessages();
  };

  const handleSmartReplyRequest = async () => {
    setLoadingReplies(true);
    try {
      const replies = await generateSmartReplies(currentUserId, targetUserId, messages);
      setSmartReplies(replies);
    } finally {
      setLoadingReplies(false);
    }
  };
  
  const handleSummarize = async () => {
      const res = await summarizeChat(messages);
      setSummary(res);
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 w-full">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <button onClick={onBack} className="md:hidden p-1 text-slate-600 hover:bg-slate-100 rounded-full">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
            {targetUserId.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-slate-800">{targetUserId}</h3>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <p className="text-xs text-slate-500">Online</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
            <button onClick={handleSummarize} className="text-slate-500 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-full transition-all" title="Summarize Chat">
                <MoreVertical className="w-5 h-5" />
            </button>
        </div>
      </div>
      
      {summary && (
          <div className="bg-blue-50 p-3 text-xs text-blue-800 border-b border-blue-100 flex justify-between items-start">
              <div>
                  <span className="font-bold">AI Summary: </span>
                  {summary}
              </div>
              <button onClick={() => setSummary(null)} className="text-blue-400 hover:text-blue-600 ml-2">x</button>
          </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
                <div className="p-4 bg-white rounded-full shadow-sm">
                    <Send className="w-6 h-6 opacity-50" />
                </div>
                <p>Start the conversation with {targetUserId}</p>
            </div>
        ) : (
            messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
                <div
                key={msg.id}
                className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm text-sm ${
                    isMe
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                    }`}
                >
                    <p>{msg.text}</p>
                    <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                </div>
                </div>
            );
            })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Smart Replies Area */}
      {(smartReplies.length > 0 || loadingReplies) && (
        <div className="px-4 py-2 flex space-x-2 overflow-x-auto no-scrollbar bg-slate-50/50 border-t border-slate-100">
          {loadingReplies ? (
             <div className="flex items-center space-x-2 text-xs text-slate-500 animate-pulse">
                 <Sparkles className="w-3 h-3" />
                 <span>Thinking...</span>
             </div>
          ) : (
              smartReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(reply)}
                  className="flex-shrink-0 bg-white border border-purple-200 hover:bg-purple-50 hover:border-purple-300 text-purple-700 text-xs px-3 py-1.5 rounded-full transition-colors shadow-sm flex items-center space-x-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{reply}</span>
                </button>
              ))
          )}
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleSmartReplyRequest}
            className="p-2 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-full transition-colors"
            title="Generate AI Suggestions"
          >
            <Sparkles className="w-5 h-5" />
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputText);
            }}
            className="flex-1 flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-slate-100 border-0 rounded-full px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none text-sm text-slate-800 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-md shadow-blue-500/20"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;