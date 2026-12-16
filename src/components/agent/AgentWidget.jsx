import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, RotateCcw, ShieldCheck, X } from 'lucide-react';
import AgentInput from '@/components/agent/AgentInput';
import AgentMessageList, { EduLearnMentorAvatar } from '@/components/agent/AgentMessageList';
import SuggestedPrompts from '@/components/agent/SuggestedPrompts';
import { useAgentChat } from '@/hooks/useAgentChat';

export default function AgentWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const { messages, isLoading, error, sendMessage, clearChat } = useAgentChat();

  useEffect(() => {
    if (!isOpen) return undefined;

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleMinimize = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsExpanded(false);
    launcherRef.current?.focus();
  };

  const sizeClasses = isExpanded
    ? 'h-[min(780px,calc(100dvh-6.5rem))] w-[min(calc(100vw-2rem),680px)]'
    : 'h-[min(680px,calc(100dvh-6.5rem))] w-[min(calc(100vw-2rem),500px)]';

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby="edulearn-assistant-title"
          className={`flex origin-bottom-right flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-modal animate-[agentDialogIn_220ms_cubic-bezier(0.16,1,0.3,1)] transition-[width,height] duration-200 motion-reduce:animate-none motion-reduce:transition-none ${sizeClasses}`}
        >
          {/* Human Profile Header */}
          <header className="flex shrink-0 items-center justify-between bg-[#111827] px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex size-10 shrink-0 items-center justify-center rounded-full ring-2 ring-white/25">
                <EduLearnMentorAvatar size={40} />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-[#111827] bg-[#059669]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2
                    id="edulearn-assistant-title"
                    className="truncate text-sm font-bold leading-tight !text-white"
                  >
                    Aarav
                  </h2>
                  <span className="rounded-full bg-[#059669]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#6EE7B7]">
                    Online
                  </span>
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#E2E8F0]/80">
                  <ShieldCheck size={12} className="shrink-0 text-[#7C3AED]" aria-hidden="true" />
                  <span className="truncate">EduLearn Course Advisor</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={clearChat}
                title="New chat"
                aria-label="Reset conversation"
                className="flex size-8 items-center justify-center rounded-lg text-[#E2E8F0]/80 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isExpanded ? 'Default size' : 'Expand chat'}
                aria-label={isExpanded ? 'Restore default chat size' : 'Expand chat size'}
                className="flex size-8 items-center justify-center rounded-lg text-[#E2E8F0]/80 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
              >
                {isExpanded ? (
                  <Minimize2 size={15} aria-hidden="true" />
                ) : (
                  <Maximize2 size={15} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleMinimize}
                title="Minimize chat"
                aria-label="Minimize chat"
                className="flex size-8 items-center justify-center rounded-lg text-[#E2E8F0]/80 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleClose}
                title="Close chat"
                aria-label="Close Aarav — EduLearn Course Advisor"
                className="flex size-8 items-center justify-center rounded-lg text-[#E2E8F0]/80 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <AgentMessageList messages={messages} isLoading={isLoading} error={error} />

          {/* Compact single-row quick prompts */}
          <SuggestedPrompts onSelect={sendMessage} disabled={isLoading} />

          {/* Input */}
          <AgentInput inputRef={inputRef} onSend={sendMessage} isLoading={isLoading} />
        </section>
      )}

      {/* Animated Avatar Launcher */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={
          isOpen
            ? 'Minimize Aarav — EduLearn Course Advisor'
            : 'Chat with Aarav — EduLearn Course Advisor'
        }
        className={`group relative flex size-14 shrink-0 items-center justify-center rounded-full bg-[#111827] p-0 text-white shadow-modal transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:shadow-[0_12px_28px_-6px_rgba(79,70,229,0.45)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 motion-reduce:animate-none motion-reduce:transition-none ${
          isOpen
            ? 'ring-2 ring-[#4F46E5]'
            : 'animate-[agentFloat_3.2s_ease-in-out_infinite] ring-2 ring-[#4F46E5]/55 hover:ring-[#4338CA]'
        }`}
      >
        <EduLearnMentorAvatar size={56} />
        <span aria-hidden="true" className="absolute bottom-0 right-0 flex size-3.5">
          {!isOpen && (
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#059669] opacity-65 motion-reduce:animate-none" />
          )}
          <span className="relative inline-flex size-3.5 rounded-full border-2 border-[#FFFFFF] bg-[#059669]" />
        </span>
      </button>
    </div>
  );
}