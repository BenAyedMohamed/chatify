'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { messageQueries } from '@/lib/supabase/queries';
import { getPersona } from '@/lib/personas/config';
import type { Message } from '@/types';

export default function ChatInterface() {
  const [input, setInput] = useState('');
  const [streamingMessage, setStreamingMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const {
    currentPersona,
    currentConversation,
    messages,
    isStreaming,
    tokensPerSecond,
    addMessage,
    setStreaming,
    setTokensPerSecond,
  } = useChatStore();

  const persona = currentPersona ? getPersona(currentPersona) : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !currentConversation || !persona || isStreaming) return;

    const userMessage = input.trim();
    setInput('');
    
    // Sauvegarder le message utilisateur
    const savedUserMessage = await messageQueries.create({
      conversation_id: currentConversation.id,
      role: 'user',
      content: userMessage,
    });
    
    addMessage(savedUserMessage);
    setStreaming(true);
    setStreamingMessage('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMessage }],
          persona: currentPersona,
          conversationId: currentConversation.id,
        }),
      });

      if (!response.ok) throw new Error('Erreur lors de la requête');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No reader available');

      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.done) {
                setTokensPerSecond(data.tokensPerSecond);
                break;
              }

              fullText += data.content;
              setStreamingMessage(fullText);
              setTokensPerSecond(data.tokensPerSecond);
            } catch (e) {
              console.error('Parse error:', e);
            }
          }
        }
      }

      // Le message est déjà sauvegardé par l'API, on le récupère
      const assistantMessages = await messageQueries.getByConversation(currentConversation.id);
      const lastAssistantMessage = assistantMessages.filter(m => m.role === 'assistant').pop();
      
      if (lastAssistantMessage) {
        addMessage(lastAssistantMessage);
      }

      setStreamingMessage('');
    } catch (error) {
  console.error('Chat error:', error);
  

  const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
  alert(errorMessage); 
} finally {
      setStreaming(false);
      setTokensPerSecond(null);
    }
  };

  if (!persona) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Sélectionnez un persona pour commencer</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`bg-gradient-to-r ${persona.bgGradient} p-4 text-white shadow-lg`}>
        <div className="flex items-center gap-3 md:justify-start justify-center md:ml-0 ml-1">
          <span className="text-4xl">{persona.avatar}</span>
          <div>
            <h2 className="text-xl font-bold">{persona.name}</h2>
            <p className="text-sm opacity-90">{persona.title}</p>
          </div>
        </div>
        
        {tokensPerSecond && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 flex items-center gap-2 text-xs bg-white/20 rounded-full px-3 py-1 w-fit md:ml-0 ml-12"
          >
            <Sparkles className="w-3 h-3" />
            {tokensPerSecond.toFixed(1)} tokens/s
          </motion.div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} persona={persona} />
          ))}
        </AnimatePresence>

        {streamingMessage && (
          <MessageBubble
            message={{
              id: 'streaming',
              conversation_id: currentConversation?.id || '',
              role: 'assistant',
              content: streamingMessage,
              created_at: new Date().toISOString(),
            }}
            persona={persona}
            isStreaming
          />
        )}

        {isStreaming && !streamingMessage && (
          <div className="flex items-center gap-2 text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">{persona.name} réfléchit...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t p-4">
        <div className="flex gap-2">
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
            placeholder={`Discutez avec ${persona.name}...`}
            className="flex-1 resize-none rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-opacity-50 focus:border-transparent transition"
            style={{ ['--ring-color' as any]: persona.color }}
            rows={1}
            disabled={isStreaming}
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="px-6 py-3 rounded-lg font-medium text-white transition disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transform hover:scale-105"
            style={{ backgroundColor: persona.color }}
          >
            {isStreaming ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

// MessageBubble component
interface MessageBubbleProps {
  message: Message;
  persona: any;
  isStreaming?: boolean;
}

function MessageBubble({ message, persona, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gray-900 text-white'
            : 'bg-gray-100 text-gray-900'
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{persona.avatar}</span>
            <span className="text-xs font-medium" style={{ color: persona.color }}>
              {persona.name}
            </span>
          </div>
        )}
        
        <p className="whitespace-pre-wrap break-words leading-relaxed">
          {message.content}
          {isStreaming && (
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="inline-block w-1 h-4 ml-1 bg-current"
            />
          )}
        </p>

        {message.tokens_per_second && (
          <div className="mt-2 text-xs opacity-60">
            ⚡ {message.tokens_per_second} tokens/s
          </div>
        )}
      </div>
    </motion.div>
  );
}