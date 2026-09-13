import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, Loader2, Sparkles, User } from 'lucide-react';
import api from '../api/axiosInstance';

// A lightweight chat widget grounded in a specific note's content (if noteId
// is passed). Conversation is kept in-memory only for this session - it is
// not persisted to the backend or included in PDF export.
export const ChatWidget = ({ noteId, noteTopic }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    const userMessage = { role: 'user', content: trimmed };
    const historyForRequest = messages; // everything before this new message
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setError(null);
    setIsSending(true);

    try {
      const { data } = await api.post('/chat/message', {
        message: trimmed,
        noteId: noteId || null,
        history: historyForRequest,
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to get a response. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-4xl p-6 sm:p-8 shadow-xs space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <MessageCircle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold text-on-surface">Ask AI about this note</h3>
          <p className="text-[11px] text-on-surface-variant font-medium">
            {noteTopic ? `Grounded in your "${noteTopic}" notes` : 'Ask anything study-related'}
          </p>
        </div>
      </div>

      {/* Message thread */}
      {messages.length > 0 && (
        <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
          <AnimatePresence initial={false}>
            {messages.map((m, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs font-medium leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-primary text-white rounded-br-md'
                      : 'bg-surface-container-low text-on-surface rounded-bl-md border border-outline-variant/30'
                  }`}
                >
                  {m.content}
                </div>
                {m.role === 'user' && (
                  <div className="w-7 h-7 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isSending && (
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="px-4 py-2.5 rounded-2xl rounded-bl-md bg-surface-container-low border border-outline-variant/30">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-on-surface-variant" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      )}

      {error && (
        <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3">
          {error}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this topic..."
          className="flex-1 h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-medium rounded-2xl outline-none transition-all"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="w-11 h-11 shrink-0 rounded-2xl bg-primary hover:bg-primary-dark text-white flex items-center justify-center transition-all disabled:opacity-50"
        >
          {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
};