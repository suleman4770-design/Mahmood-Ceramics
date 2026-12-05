import React, { useEffect, useState } from 'react';
import { Bot, MessageSquare, Send, X } from 'lucide-react';

const starters = ['What products do you offer?', 'How do I schedule a visit?', 'Can I place a custom order?'];

export default function ChatWidget({ brandName = 'Mahmood Ceramics' }) {
  const [open, setOpen] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: `Hello. I am the ${brandName} studio assistant. Ask me about our ceramic pieces, dimensions, or studio visits.` }
  ]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMessages(previous => {
      if (previous.length === 1 && previous[0].role === 'assistant') {
        return [{ role: 'assistant', text: `Hello. I am the ${brandName} studio assistant. Ask me about our ceramic pieces, dimensions, or studio visits.` }];
      }
      return previous;
    });
  }, [brandName]);

  useEffect(() => {
    // The "Have a question?" nudge is skipped on phones, where it only covers content.
    if (window.matchMedia && !window.matchMedia('(min-width: 761px)').matches) return undefined;
    const timer = window.setTimeout(() => {
      setShowPrompt(true);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  function toggleOpen() {
    setShowPrompt(false);
    setOpen(value => !value);
  }

  async function ask(value = question) {
    const clean = value.trim();
    if (!clean || busy) return;
    setMessages(previous => [...previous, { role: 'user', text: clean }]);
    setQuestion('');
    setBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: clean })
      });
      const data = await response.json();
      setMessages(previous => [
        ...previous,
        { role: 'assistant', text: data.answer || 'I could not find an answer just yet. Please contact the studio on WhatsApp.' }
      ]);
    } catch {
      setMessages(previous => [
        ...previous,
        { role: 'assistant', text: 'The assistant service is not connected yet. Please use the WhatsApp button and our team will help.' }
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && (
        <section
          className="chat-panel fixed z-[65] bottom-[80px] right-4 sm:right-6 w-[min(368px,calc(100vw-32px))] flex flex-col"
          style={{ height: 'min(480px, calc(100dvh - 120px))' }}
          aria-label={`${brandName} assistant`}
        >
          <header className="chat-header px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="chat-avatar">
                <Bot size={16} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-medium leading-tight">{brandName} assistant</p>
                <p className="text-xs opacity-70">Studio guide</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="p-1 rounded-md hover:opacity-80">
              <X size={16} strokeWidth={1.5} />
            </button>
          </header>
          <div className="chat-messages flex-1 overflow-y-auto p-4 space-y-3" aria-live="polite">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`chat-message ${message.role === 'user' ? 'chat-message-user' : 'chat-message-assistant'}`}>
                  {message.text}
                </div>
              </div>
            ))}
            {busy && <p className="text-xs text-[var(--ink-muted)]">Thinking…</p>}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {starters.map(item => (
                  <button type="button" key={item} onClick={() => ask(item)} className="chat-starter">
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form className="chat-form p-3 flex gap-2" onSubmit={event => { event.preventDefault(); ask(); }}>
            <input
              className="field !min-h-[40px] !py-2 !text-sm"
              value={question}
              onChange={event => setQuestion(event.target.value)}
              placeholder="Ask a question"
            />
            <button type="submit" className="chat-send" aria-label="Send" disabled={!question.trim() || busy}>
              <Send size={15} strokeWidth={1.5} />
            </button>
          </form>
          <div className="chat-disclaimer">Demo replies · Connect an AI provider before launch</div>
        </section>
      )}

      {!open && showPrompt && (
        <div className="chat-prompt-bubble" role="status">
          <button type="button" className="chat-prompt-action" onClick={toggleOpen}>
            Have a question?
          </button>
          <button
            type="button"
            className="chat-prompt-close"
            onClick={() => setShowPrompt(false)}
            aria-label="Dismiss chat prompt"
          >
            <X size={12} strokeWidth={1.75} />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={toggleOpen}
        className="chat-launcher"
        aria-label={open ? 'Close studio assistant' : 'Open studio assistant'}
      >
        {open ? <X size={18} strokeWidth={1.5} /> : <MessageSquare size={18} strokeWidth={1.5} />}
      </button>
    </>
  );
}
