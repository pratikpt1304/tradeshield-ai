import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ExternalLink,
  MessageCircleQuestion,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { askShieldBot, QUICK_PROMPTS, type ChatMessage } from '../lib/chatbot';

interface HelpChatbotProps {
  aiEnabled: boolean;
}

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  source: 'kb',
  text: 'Hi! I am **ShieldBot** — your TradeShield AI guide & helpline assistant. Ask me how to use any feature, clarify a forex/risk term, or get official RBI / SEBI verification links.',
};

const MATRIX_GLYPHS = '01₹%$#@*<>+=~';
const THINK_PHASES = [
  'Analyzing query...',
  'Scanning glossary & rules...',
  'Composing clear reply...',
];

function renderFormatted(text: string): React.ReactNode {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx}>{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return <em key={idx} className="opacity-85">{part.slice(1, -1)}</em>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={idx}
                className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/15 text-[11px]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

/**
 * Matrix-style scrambling thinking loader with elapsed timer and status cycle.
 */
const MatrixThinkingBubble: React.FC = () => {
  const [tick, setTick] = useState(0);
  const [lines, setLines] = useState<string[]>([
    '0101 ₹10% <> 1011',
    '1100 #FEMA 0101 +',
    '0011 %RISK 1101 ~',
  ]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
      setLines([0, 1, 2].map(() =>
        Array.from({ length: 18 }, () =>
          MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)],
        ).join(''),
      ));
    }, 85);
    return () => window.clearInterval(id);
  }, []);

  const phase = THINK_PHASES[Math.min(THINK_PHASES.length - 1, Math.floor(tick / 5))];
  const secs = ((tick * 85) / 1000).toFixed(1);

  return (
    <div
      className="self-start max-w-[88%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 border border-[#0EA5E9]/35 bg-[#071224] text-[#38BDF8] shadow-[0_0_18px_rgba(14,165,233,0.18)] flex flex-col gap-1.5"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3 text-[10px] font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <span className="micro-beacon text-[#38BDF8]" aria-hidden="true" />
          <span>{phase}</span>
        </span>
        <span className="tabular-nums text-sky-300/80">{secs}s</span>
      </div>
      <div className="font-mono text-[10px] leading-[1.25] tracking-[0.14em] text-[#7DD3FC]/80 select-none overflow-hidden">
        <div className="truncate opacity-90">{lines[0]}</div>
        <div className="truncate opacity-65">{lines[1]}</div>
        <div className="truncate opacity-40">{lines[2]}</div>
      </div>
    </div>
  );
};

export const HelpChatbot: React.FC<HelpChatbotProps> = ({ aiEnabled }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [loading, setLoading] = useState(false);
  const [typingState, setTypingState] = useState<{ msgId: string; shown: string } | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const typeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (typeTimerRef.current !== null) {
        window.clearInterval(typeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading, typingState?.shown]);

  const startTypewriter = (reply: ChatMessage) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setMessages((prev) => [...prev, reply]);
    if (prefersReduced) {
      setTypingState(null);
      return;
    }

    const full = reply.text;
    let cursor = 0;
    const step = full.length > 260 ? 5 : full.length > 140 ? 3 : 2;
    setTypingState({ msgId: reply.id, shown: '' });

    if (typeTimerRef.current !== null) {
      window.clearInterval(typeTimerRef.current);
    }

    typeTimerRef.current = window.setInterval(() => {
      cursor = Math.min(full.length, cursor + step);
      const slice = full.slice(0, cursor);
      if (cursor >= full.length) {
        if (typeTimerRef.current !== null) {
          window.clearInterval(typeTimerRef.current);
          typeTimerRef.current = null;
        }
        setTypingState(null);
      } else {
        setTypingState({ msgId: reply.id, shown: slice });
      }
    }, 18);
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading || typingState) return;
    setInput('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    const startedAt = Date.now();
    try {
      const reply = await askShieldBot(trimmed, aiEnabled);
      // Ensure the Matrix thinking animation runs briefly even for instant offline KB answers
      const elapsed = Date.now() - startedAt;
      const minThinkMs = 1150;
      if (elapsed < minThinkMs) {
        await new Promise((resolve) => window.setTimeout(resolve, minThinkMs - elapsed));
      }
      setLoading(false);
      startTypewriter(reply);
    } catch {
      setLoading(false);
    }
  };

  const ui = (
    <>
      {/* Floating Help FAB — explicit fixed positioning so unlayered .btn-primary cannot override it */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-primary right-4 lg:right-6 bottom-24 lg:bottom-6 z-[70] min-h-[48px] px-4 shadow-2xl"
          style={{ position: 'fixed' }}
          aria-label="Open ShieldBot Help Assistant"
        >
          <MessageCircleQuestion className="w-5 h-5" />
          <span className="text-sm font-semibold">Help</span>
        </button>
      )}

      {/* Floating Glass Chat Drawer — high-opacity backdrop for razor-sharp readability */}
      {open && (
        <section
          className="bottom-24 lg:bottom-6 right-3 left-3 sm:left-auto sm:right-6 sm:w-[376px] h-[520px] max-h-[76vh] z-[75] rounded-[28px] border border-[var(--glass-outline)] bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl shadow-[0_24px_70px_rgba(15,23,42,0.28)] flex flex-col overflow-hidden micro-pop"
          style={{ position: 'fixed' }}
          role="dialog"
          aria-label="ShieldBot Help & Support Assistant"
        >
          {/* Header */}
          <div
            className="px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0"
            style={{
              background: 'linear-gradient(125deg, #0EA5E9 0%, #0A6CFF 52%, #4F46E5 100%)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm leading-tight truncate">ShieldBot Support</div>
                <div className="text-[10px] text-sky-100 flex items-center gap-1.5">
                  <span className="micro-beacon text-[#4ADE80]" aria-hidden="true" />
                  <span>Education &amp; Helpline</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (typeTimerRef.current !== null) {
                      window.clearInterval(typeTimerRef.current);
                      typeTimerRef.current = null;
                    }
                    setTypingState(null);
                    setLoading(false);
                    setMessages([WELCOME_MSG]);
                  }}
                  className="min-w-[32px] min-h-[32px] rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Reset chat"
                  title="Reset chat"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-w-[34px] min-h-[34px] rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close help chatbot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-2.5 text-xs leading-relaxed">
            {messages.map((m) => {
              const isCurrentlyTyping = typingState?.msgId === m.id;
              const displayedText = isCurrentlyTyping ? typingState.shown : m.text;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                      m.role === 'user'
                        ? 'bg-[var(--accent)] text-white rounded-br-sm'
                        : 'bg-black/[0.04] dark:bg-white/[0.07] border border-[var(--glass-outline)] rounded-bl-sm'
                    }`}
                  >
                    <div>
                      {renderFormatted(displayedText)}
                      {isCurrentlyTyping && (
                        <span
                          className="inline-block w-[2px] h-3.5 ml-0.5 align-middle bg-[var(--accent)] animate-pulse"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    {!isCurrentlyTyping && m.links && m.links.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-[var(--glass-outline)] flex flex-col gap-1.5 micro-pop">
                        {m.links.map((lk) => (
                          <a
                            key={lk.url}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span>{lk.label}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  {!isCurrentlyTyping && m.role === 'assistant' && m.source && m.id !== 'welcome' && (
                    <span className="text-[9px] muted mt-0.5 px-1">
                      {m.source === 'ai' ? 'AI explanation' : 'Built-in guide & glossary'}
                    </span>
                  )}
                </div>
              );
            })}

            {loading && <MatrixThinkingBubble />}

            {/* Quick Suggestion Chips */}
            {messages.length === 1 && !loading && !typingState && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => void send(qp)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-[var(--glass-outline)] bg-black/[0.03] dark:bg-white/[0.06] hover:border-[var(--accent)] cursor-pointer transition-colors"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Disclaimer */}
          <div className="px-3.5 py-1.5 border-t border-[var(--glass-outline)] text-[10px] muted flex items-center gap-1.5 shrink-0 bg-black/[0.02] dark:bg-white/[0.02]">
            <ShieldCheck className="w-3 h-3 shrink-0 text-[var(--accent)]" />
            <span className="truncate">Education &amp; support only · No buy/sell tips</span>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
            className="p-2.5 border-t border-[var(--glass-outline)] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything (e.g. FEMA?)..."
              className="glass-input min-h-[40px] text-xs flex-1"
              maxLength={300}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading || Boolean(typingState)}
              className="btn-primary min-w-[40px] min-h-[40px] p-0 shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );

  return createPortal(ui, document.body);
};
