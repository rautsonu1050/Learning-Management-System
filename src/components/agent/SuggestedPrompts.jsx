const WEBSITE_PROMPTS = [
  'Available courses',
  'Verify a certificate',
  'My course progress',
  'Quiz passing rules',
];

export default function SuggestedPrompts({ onSelect, disabled = false }) {
  return (
    <div
      aria-label="Suggested EduLearn questions"
      className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-t border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {WEBSITE_PROMPTS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
          className="shrink-0 whitespace-nowrap rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#111827] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4338CA] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}