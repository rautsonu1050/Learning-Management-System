import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, User } from 'lucide-react';

export function EduLearnMentorAvatar({ size = 28 }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#111827]"
    >
      <img
        src="/images/agent-avatar.jpg"
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        className="block size-full scale-[1.12] object-cover object-center"
      />
    </span>
  );
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-2.5 overflow-hidden rounded-xl border border-[#E2E8F0]/15 bg-[#111827] shadow-xs">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-[#E2E8F0]/80">
        <span className="font-mono font-medium lowercase">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code snippet'}
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[#E2E8F0] transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] motion-reduce:transition-none"
        >
          {copied ? (
            <>
              <Check size={12} className="text-[#059669]" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[11.5px] leading-relaxed text-[#E2E8F0]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function InlineFormattedText({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#111827]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md border border-[#E2E8F0] bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#4F46E5]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function parseTableRow(line) {
  const trimmed = line.trim();
  const inner = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  return inner.split('|').map((cell) => cell.trim());
}

function isTableSeparator(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  return /^\|?[\s:-]+(\|[\s:-]+)+\|?$/.test(trimmed);
}

function renderRichLines(text, keyPrefix) {
  const lines = text.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows = [];

      while (i < lines.length && lines[i].trim().includes('|')) {
        const rowCells = parseTableRow(lines[i]);
        if (rowCells.some(Boolean)) {
          rows.push(rowCells);
        }
        i += 1;
      }

      elements.push(
        <div
          key={`${keyPrefix}-table-${i}`}
          className="my-2.5 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs"
        >
          <table className="w-full border-collapse text-left text-[11.5px]">
            <thead className="bg-[#EEF2FF] text-[#111827]">
              <tr>
                {headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    className="whitespace-nowrap border-b border-[#E2E8F0] px-2.5 py-2 font-bold"
                  >
                    <InlineFormattedText text={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="transition-colors even:bg-[#F8FAFC] hover:bg-[#EEF2FF]/60">
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-2 align-top text-[#475569]">
                      <InlineFormattedText text={row[cIdx] || ''} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      elements.push(<hr key={`${keyPrefix}-hr-${i}`} className="my-2.5 border-[#E2E8F0]" />);
      i += 1;
      continue;
    }

    if (/^([-*]|\d+\.)\s+/.test(trimmed)) {
      const isOrdered = /^\d+\.\s+/.test(trimmed);
      const listItems = [];

      while (i < lines.length && /^([-*]|\d+\.)\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^([-*]|\d+\.)\s+/, ''));
        i += 1;
      }

      const ListTag = isOrdered ? 'ol' : 'ul';
      elements.push(
        <ListTag
          key={`${keyPrefix}-list-${i}`}
          className={`my-1.5 space-y-1 pl-4 text-[#475569] ${
            isOrdered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              <InlineFormattedText text={item} />
            </li>
          ))}
        </ListTag>
      );
      continue;
    }

    if (/^#{1,6}\s+/.test(trimmed)) {
      const headingText = trimmed.replace(/^#{1,6}\s+/, '');
      elements.push(
        <p
          key={`${keyPrefix}-h-${i}`}
          className="mt-2.5 mb-1 text-[13px] font-bold text-[#111827]"
        >
          <InlineFormattedText text={headingText} />
        </p>
      );
      i += 1;
      continue;
    }

    if (!trimmed) {
      i += 1;
      continue;
    }

    elements.push(
      <p key={`${keyPrefix}-p-${i}`} className="my-1 leading-relaxed text-[#475569]">
        <InlineFormattedText text={line} />
      </p>
    );
    i += 1;
  }

  return elements;
}

function FormattedText({ text }) {
  const blocks = String(text).split(/(```[\s\S]*?```)/g);

  return blocks.map((block, idx) => {
    if (block.startsWith('```') && block.endsWith('```') && block.length >= 6) {
      const inner = block.slice(3, -3);
      const langMatch = inner.match(/^([a-zA-Z0-9_+-]+)\n/);
      const language = langMatch ? langMatch[1] : 'code';
      const code = (langMatch ? inner.slice(langMatch[0].length) : inner).trim();
      return <CodeBlock key={idx} language={language} code={code} />;
    }

    return <div key={idx}>{renderRichLines(block, `b-${idx}`)}</div>;
  });
}

export default function AgentMessageList({ messages, isLoading, error }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, error]);

  return (
    <div aria-live="polite" className="flex-1 space-y-3.5 overflow-y-auto bg-[#F8FAFC] p-4">
      {messages.map((msg) => {
        const isUser = msg.role === 'user';
        const hasRichLayout =
          !isUser && (msg.content.includes('|---') || msg.content.includes('```'));

        return (
          <div
            key={msg.id}
            className={`flex items-end gap-2 animate-[agentMsgIn_180ms_ease-out] motion-reduce:animate-none ${
              isUser ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {isUser ? (
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-white shadow-xs">
                <User size={14} aria-hidden="true" />
              </div>
            ) : (
              <EduLearnMentorAvatar size={28} />
            )}

            <div
              className={`flex min-w-0 flex-col ${
                isUser
                  ? 'max-w-[82%] items-end'
                  : `${hasRichLayout ? 'max-w-[92%]' : 'max-w-[86%]'} items-start`
              }`}
            >
              {!isUser && (
                <span className="mb-0.5 ml-1 text-[10px] font-bold tracking-wide text-[#64748B]">
                  Aarav
                </span>
              )}
              <div
                className={`w-full wrap-anywhere rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  isUser
                    ? 'rounded-br-xs bg-linear-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow-xs'
                    : 'rounded-bl-xs border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] shadow-card'
                }`}
              >
                {isUser ? msg.content : <FormattedText text={msg.content} />}
              </div>
            </div>
          </div>
        );
      })}

      {isLoading && (
        <div className="flex items-end gap-2 animate-[agentMsgIn_180ms_ease-out] motion-reduce:animate-none">
          <EduLearnMentorAvatar size={28} />
          <div
            aria-label="Aarav is typing"
            className="flex items-center gap-1.5 rounded-2xl rounded-bl-xs border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-3 shadow-card"
          >
            <span className="size-1.5 animate-bounce rounded-full bg-[#4F46E5] [animation-delay:-0.2s] motion-reduce:animate-none" />
            <span className="size-1.5 animate-bounce rounded-full bg-[#4F46E5] [animation-delay:-0.1s] motion-reduce:animate-none" />
            <span className="size-1.5 animate-bounce rounded-full bg-[#4F46E5] motion-reduce:animate-none" />
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/10 px-3 py-2.5 text-xs font-medium text-[#DC2626] animate-[agentMsgIn_180ms_ease-out] motion-reduce:animate-none"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 wrap-anywhere">{error}</span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}