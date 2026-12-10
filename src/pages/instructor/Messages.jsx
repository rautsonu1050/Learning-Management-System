import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageSquarePlus, Send } from 'lucide-react';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { INITIAL_COURSES } from '@/data/courses';
import { INITIAL_STUDENTS } from '@/data/students';
import { notificationService } from '@/services/notificationService';
import { USER_ROLES } from '@/utils/constants';
import { formatRelativeTime } from '@/utils/formatDate';

const STORAGE_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}messages`;

const INITIAL_THREADS = [
  {
    id: 'thr-1',
    studentId: 'stud-1',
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
    studentId: 'stud-2',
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
    studentId: 'stud-4',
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

  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [recipientId, setRecipientId] = useState(INITIAL_STUDENTS[0]?.id || '');
  const [courseTitle, setCourseTitle] = useState(INITIAL_COURSES[0]?.title || '');
  const [composeText, setComposeText] = useState('');

  const reloadThreads = useCallback(() => {
    setThreads(readThreads());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadThreads);
    return () => window.removeEventListener('storage', reloadThreads);
  }, [reloadThreads]);

  const saveThreads = (nextThreads) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextThreads));
    setThreads(nextThreads);
  };

  const filteredThreads = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return threads.filter(
      (t) =>
        !normalized ||
        t.studentName.toLowerCase().includes(normalized) ||
        t.courseTitle.toLowerCase().includes(normalized)
    );
  }, [threads, query]);

  const activeThread =
    threads.find((t) => t.id === selectedId) || filteredThreads[0] || null;

  const handleSelectThread = (threadId) => {
    setSelectedId(threadId);
    saveThreads(
      threads.map((t) => (t.id === threadId ? { ...t, unread: false } : t))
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

    const nextThreads = threads.map((t) =>
      t.id === activeThread.id
        ? { ...t, unread: false, messages: [...t.messages, newMessage] }
        : t
    );

    saveThreads(nextThreads);
    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `New message from Instructor in ${activeThread.courseTitle}`,
      link: '/student/messages',
    });
    setDraft('');
  };

  const handleComposeSubmit = (event) => {
    event.preventDefault();
    if (!composeText.trim()) return;

    const student =
      INITIAL_STUDENTS.find((s) => s.id === recipientId) || INITIAL_STUDENTS[0];

    const newThread = {
      id: `thr-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      courseTitle,
      unread: false,
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'instructor',
          text: composeText.trim(),
          sentAt: new Date().toISOString(),
        },
      ],
    };

    saveThreads([newThread, ...threads]);
    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `Instructor sent you a message about ${courseTitle}`,
      link: '/student/messages',
    });

    setSelectedId(newThread.id);
    setComposeText('');
    setIsComposeOpen(false);
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Messages"
        subtitle="Send announcements, answer student questions, and follow up on coursework."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Messages' },
        ]}
        actions={
          <Button
            variant="primary"
            leftIcon={<MessageSquarePlus size={16} />}
            onClick={() => setIsComposeOpen(true)}
          >
            Message Student
          </Button>
        }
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
                        'flex max-w-lg flex-col rounded-[12px] p-3.5 text-sm',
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

      {/* Compose Message Modal */}
      <Modal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        title="Send Message to Student"
        size="sm"
      >
        <form onSubmit={handleComposeSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="compose-student"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Student
            </label>
            <select
              id="compose-student"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {INITIAL_STUDENTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="compose-course"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Course
            </label>
            <select
              id="compose-course"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {INITIAL_COURSES.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="compose-text"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Message
            </label>
            <textarea
              id="compose-text"
              rows={4}
              required
              value={composeText}
              onChange={(e) => setComposeText(e.target.value)}
              placeholder="Write your message to the student..."
              className="w-full rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsComposeOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Send Message
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}