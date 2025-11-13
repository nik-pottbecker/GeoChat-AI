import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, Source } from '../types';
import { UserIcon, BotIcon, SendIcon, LinkIcon } from './icons';

interface MessageProps {
  message: ChatMessage;
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-4 my-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center">
          <BotIcon />
        </div>
      )}
      <div className={`max-w-md lg:max-w-xl p-4 rounded-xl shadow-md ${isUser ? 'bg-brand-primary text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
        <p className="whitespace-pre-wrap">{message.content}</p>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-600">
            <h4 className="text-xs font-bold text-slate-400 mb-2">Sources:</h4>
            <ul className="space-y-1">
              {message.sources.map((source, index) => (
                <li key={index}>
                  <a
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-secondary hover:text-blue-300 text-sm transition-colors duration-200"
                  >
                    <LinkIcon />
                    {source.title || new URL(source.uri).hostname}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {isUser && (
        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center">
          <UserIcon />
        </div>
      )}
    </div>
  );
};

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  disabled: boolean;
  disabledPlaceholder: string;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, isLoading, disabled, disabledPlaceholder }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading && !disabled) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-lg shadow-2xl overflow-hidden">
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}
        {isLoading && (
           <div className="flex items-start gap-4 my-4">
             <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center">
                <BotIcon />
             </div>
             <div className="max-w-md lg:max-w-xl p-4 rounded-xl shadow-md bg-slate-700 text-slate-200 rounded-bl-none">
                <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse"></div>
                </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-slate-700">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={disabled ? disabledPlaceholder : "Ask anything..."}
            className="flex-1 bg-slate-700 text-slate-200 p-3 rounded-lg resize-none focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:cursor-not-allowed max-h-40"
            rows={1}
            disabled={isLoading || disabled}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim() || disabled}
            className="bg-brand-primary h-12 w-12 flex items-center justify-center rounded-full text-white hover:bg-brand-secondary transition-colors duration-200 disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            <SendIcon />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;
