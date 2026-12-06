import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Send, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { agentService } from '../services/agentService';
import type { AgentMessage, AgentProposal } from '../types/agent';

const QUICK_PROMPTS = [
  'Create a listing',
  'Place a bid',
  'Submit a deliverable',
  'Report a problem',
];

export function AgentDrawer() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setError(null);

    const userMsg: AgentMessage = {
      id: `umsg-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
      isDemo: true,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const reply = await agentService.sendMessage(
        trimmed,
        user?.role ?? null
      );
      setMessages((prev) => [...prev, reply]);
    } catch {
      setError('Unable to reach the demo agent.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleReviewAndConfirm = (proposal: AgentProposal) => {
    setIsOpen(false);
    navigate(proposal.targetRoute, {
      state: proposal.prefill ? { prefill: proposal.prefill } : undefined,
    });
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open Agent Assistant"
        className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-olive px-4 py-3 text-xs font-semibold text-cream shadow-lg transition-transform hover:scale-[1.02] hover:bg-olive-secondary"
      >
        <Sparkles className="h-4 w-4 text-gold" strokeWidth={1.75} />
        <span>Agent</span>
      </button>

      {/* Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          />

          <aside
            aria-label="Agent Panel"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-beige bg-cream text-ink shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-beige bg-ivory px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-olive text-gold">
                  <Bot className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Meio-Termo Agent
                  </h2>
                  <p className="text-[11px] text-sage">
                    Demo assistant · Never handles secret prices
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/settings/agent');
                    }}
                    className="rounded-lg border border-beige bg-cream px-2.5 py-1 text-[11px] font-medium text-olive hover:border-sage-light"
                  >
                    Permissions
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Agent Panel"
                  className="rounded-lg p-1.5 text-sage hover:bg-cream hover:text-ink"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {messages.length === 0 ? (
                <div className="space-y-4 py-6 text-center">
                  <p className="text-xs leading-relaxed text-sage">
                    Ask the demo agent to prepare a listing, bid, deliverable,
                    or support report. You always review and enter secret prices
                    yourself.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendPrompt(q)}
                        className="rounded-xl border border-beige bg-ivory px-3 py-1.5 text-xs font-medium text-ink hover:border-sage-light"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-olive text-cream'
                          : 'border border-beige bg-ivory text-ink'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.proposal && (
                      <div className="mt-2 w-full rounded-2xl border border-sage-light bg-ivory p-4 shadow-xs">
                        <span className="text-[10px] font-semibold tracking-wider text-olive uppercase">
                          Proposal (Demo)
                        </span>
                        <h3 className="mt-1 text-sm font-semibold text-ink">
                          {msg.proposal.title}
                        </h3>
                        <p className="mt-1 text-xs text-ink">
                          {msg.proposal.summary}
                        </p>
                        <p className="mt-1.5 text-[11px] text-sage">
                          <strong>Why:</strong> {msg.proposal.reason}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleReviewAndConfirm(msg.proposal!)}
                          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                        >
                          <span>Review &amp; Confirm</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 text-gold"
                            strokeWidth={1.5}
                          />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-sage">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-beige border-t-olive" />
                  <span>Thinking (Demo)...</span>
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-rose-600">{error}</p>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-beige bg-ivory p-4"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask the agent (never enter secret prices)..."
                className="flex-1 rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-xs text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message to agent"
                className="inline-flex items-center justify-center rounded-xl bg-olive p-2.5 text-cream hover:bg-olive-secondary disabled:opacity-50"
              >
                <Send className="h-4 w-4 text-gold" strokeWidth={1.5} />
              </button>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
