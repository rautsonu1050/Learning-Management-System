import { useEffect, useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import Button from '@/components/common/Button';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { formatRelativeTime } from '@/utils/formatDate';

const STORAGE_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}messages`;

const INITIAL_THREADS = [
  {
    id: 'thr-1',
    studentName: 'Alex Rivera',
    courseTitle: 'React 19 & Modern Frontend Architecture',
    unread: true,
    messages: [
      {
        id: 'm-1',
        sender: 'student',
        text: 'Hi Dr. Jenkins, should we split AuthContext state from action dispatchers in large apps?',
        sentAt: '2026-12-09T16:10:00Z',
      },
    ],
  },
  {
    id: 'thr-2',
    studentName: 'Maya Lin',
    courseTitle: 'Design Systems with Tailwind CSS v4',
    unread: false,
    messages: [
      {
        id: 'm-2',
        sender: 'student',
        text: 'Thank you for the feedback on my modal accessibility audit!',
        sentAt: '2026-12-08T10:30:00Z',
      },
      {
        id: 'm-3',
        sender: 'instructor',
        text: 'You are welcome, Maya! Keep up the great attention to keyboard focus states.',
        sentAt: '2026-12-08T11:05:00Z',
      },
    ],
  },
  {
    id: 'thr-3',
    studentName: 'Sofia Morales',
    courseTitle: 'Node.js, Express & MongoDB Backend APIs',
    unread: true,
    messages: [
      {
        id: 'm-4',
        sender: 'student',
        text: 'Could you clarify where JWT refresh tokens should be validated in Express middleware?',
        sentAt: '2026-12-07T14:15:00Z',
      },
    ],
  },
];

function readThreads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_THREADS));
      return INITIAL_THREADS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_THREADS;
  } catch {
    return INITIAL_THREADS;
  }
}

export default function Messages() {
  const [threads, setThreads] = useState(readThreads);
  const [selectedId, setSelectedId] = useState(() => readThreads()[0]?.id || '');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  }, [threads]);

  const filteredThreads = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return threads.filter(
      (t) =>
        !normalized ||
        t.studentName.toLowerCase().includes(normalized) ||
        t.courseTitle.toLowerCase().includes(normalized)
    );
  }, [threads, query]);

  const activeThread = threads.find((t) => t.id === selectedId) || filteredThreads[0] || null;

  const handleSelectThread = (threadId) => {
    setSelectedId(threadId);
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: false } : t))
    );
  };

  const handleSendReply = (event) => {
    event.preventDefault();
    if (!activeThread || !draft.trim()) return;

    const newMessage = {
      id: `m-${Date.now()}`,
      sender: 'instructor',
      text: draft.trim(),
      sentAt: new Date().toISOString(),
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, unread: false, messages: [...t.messages, newMessage] }
          : t
      )
    );
    setDraft('');
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Messages"
        subtitle="Respond to student questions and course discussions."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Messages' },
        ]}
      />

      <div className="edu-card grid min-h-[520px] grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Thread List */}
        <aside className="border-b border-border lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="border-b border-border p-4">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search conversations..."
              ariaLabel="Search student messages"
            />
          </div>

          <ul className="divide-y divide-border">
            {filteredThreads.length === 0 ? (
              <li className="p-6 text-center text-xs text-text-secondary">
                No conversations matched your search.
              </li>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = activeThread?.id === thread.id;
                const lastMsg = thread.messages[thread.messages.length - 1];
                return (
                  <li key={thread.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectThread(thread.id)}
                      className={[
                        'flex w-full flex-col gap-1 p-4 text-left transition-colors',
                        isSelected
                          ? 'bg-[#EEF2FF]/70'
                          : 'bg-surface hover:bg-background',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-heading">
                          {thread.studentName}
                        </span>
                        {thread.unread && (
                          <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />
                        )}
                      </div>
                      <p className="truncate text-[11px] font-medium text-primary">
                        {thread.courseTitle}
                      </p>
                      <p className="line-clamp-1 text-xs text-text-secondary">
                        {lastMsg?.text}
                      </p>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </aside>

        {/* Active Conversation */}
        <section className="flex flex-col lg:col-span-8">
          {activeThread ? (
            <>
              <div className="border-b border-border px-6 py-4">
                <h2 className="text-base font-semibold text-heading">
                  {activeThread.studentName}
                </h2>
                <p className="text-xs text-text-secondary">{activeThread.courseTitle}</p>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-background/50 p-6">
                {activeThread.messages.map((msg) => {
                  const isInstructor = msg.sender === 'instructor';
                  return (
                    <div
                      key={msg.id}
                      className={[
                        'flex flex-col max-w-lg rounded-[12px] p-3.5 text-sm',
                        isInstructor
                          ? 'ml-auto bg-primary text-white'
                          : 'border border-border bg-surface text-text-primary',
                      ].join(' ')}
                    >
                      <p className="leading-relaxed">{msg.text}</p>
                      <span
                        className={[
                          'mt-1.5 text-[11px]',
                          isInstructor ? 'text-[#E0E7FF]' : 'text-text-muted',
                        ].join(' ')}
                      >
                        {formatRelativeTime(msg.sentAt)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSendReply}
                className="flex items-center gap-3 border-t border-border bg-surface p-4"
              >
                <label htmlFor="message-reply-input" className="sr-only">
                  Reply message
                </label>
                <input
                  id="message-reply-input"
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Reply to ${activeThread.studentName}...`}
                  className="h-[42px] flex-1 rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button type="submit" variant="primary" leftIcon={<Send size={15} />}>
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-text-secondary">
              Select a conversation to view messages.
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}