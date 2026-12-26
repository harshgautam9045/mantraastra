import { useState, type FormEvent } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import { Badge, Button, Card, PageHeader } from '../components/ui';
import { apiRequest } from '../lib/api';

interface ChatMessage {
  id: number;
  role: 'assistant' | 'user';
  text: string;
  source?: string;
}

const SUGGESTIONS = [
  'What is on today’s mess menu?',
  'Do I have any pending hostel fees?',
  'What is my outpass status & curfew?',
  'Show my active complaints',
  'Any important hostel notices?',
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Hi! I’m your NIVASA Hostel Assistant. Ask me about today’s mess menu, pending fees, outpass status, curfew rules, complaints, or latest notices.',
      source: 'NIVASA_SMART_ENGINE',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: trimmed }]);
    setInput('');
    setSending(true);
    try {
      const res = await apiRequest<{ reply: string; source: string }>('/api/assistant/chat', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: res.reply, source: res.source },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: 'Sorry, I ran into a temporary issue. Please try again.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="NIVASA AI Assistant"
        description="Answers grounded in your live hostel data. Add GEMINI_API_KEY in server/.env to upgrade to live Gemini responses."
      />

      <Card className="flex h-[68vh] min-h-[460px] flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#efe9df] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ebe1d2]/60 text-[#234b5a]">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1f1b16]">NIVASA Assistant</p>
              <p className="text-[11px] text-emerald-700">Connected to live hostel records</p>
            </div>
          </div>
          <Badge tone="indigo">
            <Sparkles className="h-3 w-3" /> Smart Context
          </Badge>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#234b5a] text-[#fcfaf6] shadow-sm shadow-bronze-700/20'
                    : 'border border-[#e1d7c8] bg-[#ebe1d2]/60 text-[#2e2720]'
                }`}
              >
                {m.text.replace(/\*\*/g, '')}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-[#e1d7c8] bg-[#ebe1d2]/60 px-4 py-3 text-xs text-[#706253]">
                Checking live hostel records…
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#efe9df] bg-[#fffdf9] px-4 py-3">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => void sendMessage(s)}
                className="rounded-full border border-[#e1d7c8] bg-[#ebe1d2]/60 px-3 py-1 text-[11px] font-medium text-[#564a3e] transition hover:border-[#ded0bb] hover:bg-[#ebe1d2]/65 hover:text-[#234b5a] cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask anything about your hostel…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-xl border border-[#ded0bb] bg-[#fffdf9] px-4 py-2.5 text-sm focus:border-[#234b5a] focus:outline-none focus:ring-2 focus:ring-[#234b5a]/14"
            />
            <Button type="submit" loading={sending}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
