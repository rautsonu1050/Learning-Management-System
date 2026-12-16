import { useState } from 'react';
import { SendHorizontal } from 'lucide-react';

const MAX_LENGTH = 400;

export default function AgentInput({ inputRef, onSend, isLoading = false }) {
  const [value, setValue] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="shrink-0 border-t border-[#E2E8F0] bg-[#FFFFFF] p-3">
      <label htmlFor="edulearn-agent-input" className="sr-only">
        Ask Aarav about EduLearn
      </label>
      <div className="flex items-center gap-2">
        <input
          id="edulearn-agent-input"
          ref={inputRef}
          type="text"
          value={value}
          maxLength={MAX_LENGTH}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask Aarav about EduLearn or any course..."
          disabled={isLoading}
          className="h-10 min-w-0 flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-[13px] text-[#111827] placeholder:text-[#64748B] transition-colors duration-150 focus:border-[#4F46E5] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isLoading || !value.trim()}
          aria-busy={isLoading || undefined}
          aria-label="Send message"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-xs transition-all duration-150 hover:bg-[#4338CA] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
        >
          <SendHorizontal size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}