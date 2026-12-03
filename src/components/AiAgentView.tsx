import { FormEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Send,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ChatMessage, StudentWorkspaceState } from '../types';
import { calculateRoadmapProgress } from '../utils/careerLogic';

interface AiAgentViewProps {
  state: StudentWorkspaceState;
  loading: boolean;
  error: string | null;
  onSendMessage: (message: string) => Promise<void>;
  onClearChat: () => void;
}

const QUICK_PROMPTS = [
  'What should I learn next based on my progress?',
  'Create a 5-day weekly action plan for me',
  'Adjust my learning plan to my completed skills',
  'Suggest a practical project for my portfolio',
];

export function AiAgentView({
  state,
  loading,
  error,
  onSendMessage,
  onClearChat,
}: AiAgentViewProps) {
  const [input, setInput] = useState('');
  const progress = calculateRoadmapProgress(state.roadmap);
  const endRef = useRef<HTMLDivElement | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput('');
    await onSendMessage(trimmed);
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (loading) return;
    await onSendMessage(prompt);
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-5"
    >
      {/* Agent Context Header */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl overflow-hidden border border-indigo-500/40 bg-[#0A0F22] shrink-0">
            <img
              src="/src/assets/images/ai_mentor_avatar_1796291425491.jpg"
              alt="PATHPILOT AI Career Agent emblem"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Personal AI Career Agent
            </h2>
            <p className="text-xs text-slate-400">
              {state.selectedCareer
                ? `Active Career: ${state.selectedCareer.title} · Roadmap Progress: ${progress.percentage}% (${progress.completedMilestones}/${progress.totalMilestones} milestones)`
                : `Student: ${state.profile.name || 'New Student'} (${state.profile.educationLevel}) · Select a career for tailored guidance`}
            </p>
          </div>
        </div>

        {state.chatHistory.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition whitespace-nowrap self-start sm:self-center"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Chat</span>
          </button>
        )}
      </section>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => handleQuickPrompt(prompt)}
            className="rounded-lg border border-slate-800 bg-[#10172B] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-500/50 hover:text-white disabled:opacity-50 transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Panel */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0C1225] flex flex-col min-h-[420px] max-h-[62vh]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.chatHistory.length === 0 ? (
            <div className="py-10 text-center space-y-2 max-w-md mx-auto">
              <p className="font-display text-base font-semibold text-white">
                Ask your career mentor anything
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">
                I track your selected career, completed milestones, and skills. Ask what to learn next, request a weekly action plan, or get project and internship advice.
              </p>
            </div>
          ) : (
            state.chatHistory.map((msg: ChatMessage) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'border border-slate-800 bg-[#121A33] text-slate-200'
                  }`}
                >
                  {msg.content}
                  {msg.actionSuggestions && msg.actionSuggestions.length > 0 && (
                    <div className="mt-3 border-t border-slate-700/70 pt-2.5 flex flex-wrap gap-2">
                      {msg.actionSuggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleQuickPrompt(suggestion)}
                          disabled={loading}
                          className="rounded-md border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs text-indigo-200 hover:bg-indigo-500/25 transition text-left"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[11px] font-mono tabular-nums text-slate-500">
                  {msg.role === 'user' ? 'You' : 'PATHPILOT Agent'} ·{' '}
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-indigo-300">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>PATHPILOT Agent is thinking...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="mx-5 mb-3 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-rose-200"
          >
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-800/80 p-4 flex items-end gap-3 bg-[#10172B] rounded-b-2xl"
        >
          <div className="flex-1">
            <label htmlFor="agent-message-input" className="sr-only">
              Message your AI Career Agent
            </label>
            <textarea
              id="agent-message-input"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Ask about skills, weekly action plans, hackathons, or projects..."
              className="w-full resize-none rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message to AI Career Agent"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50 transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </motion.div>
  );
}
