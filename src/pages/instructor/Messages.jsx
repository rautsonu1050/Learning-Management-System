import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageSquarePlus, Send } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import useCourses from '@/hooks/useCourses';
import { communityService } from '@/services/communityService';
import { studentService } from '@/services/studentService';
import { formatRelativeTime } from '@/utils/formatDate';

export default function Messages() {
  const { courses } = useCourses();
  const [students, setStudents] = useState([]);
  const [threads, setThreads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');

  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [recipientId, setRecipientId] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [composeText, setComposeText] = useState('');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [threadList, studentList] = await Promise.all([
        communityService.getThreads(),
        studentService.getAllStudents(),
      ]);
      setThreads(threadList);
      setStudents(studentList);
      setSelectedId((prev) => prev || threadList[0]?.id || '');
      setRecipientId((prev) => prev || studentList[0]?.id || '');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, [loadData]);

  const filteredThreads = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return threads.filter(
      (t) =>
        !normalized ||
        t.studentName?.toLowerCase().includes(normalized) ||
        t.courseTitle?.toLowerCase().includes(normalized)
    );
  }, [threads, query]);

  const activeThread =
    threads.find((t) => t.id === selectedId) || filteredThreads[0] || null;

  const handleSelectThread = async (threadId) => {
    setSelectedId(threadId);
    const updated = await communityService.markThreadRead(threadId);
    if (updated) {
      setThreads((prev) => prev.map((t) => (t.id === threadId ? updated : t)));
    }
  };

  const handleSendReply = async (event) => {
    event.preventDefault();
    if (!activeThread || !draft.trim()) return;

    const updated = await communityService.replyThread(activeThread.id, {
      text: draft.trim(),
      sender: 'instructor',
    });
    if (updated) {
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? updated : t))
      );
    }
    setDraft('');
  };

  const handleComposeSubmit = async (event) => {
    event.preventDefault();
    if (!composeText.trim()) return;

    const student =
      students.find((s) => s.id === recipientId) || students[0];
    const selectedCourse =
      courseTitle || courses[0]?.title || 'General Course Announcement';

    const newThread = await communityService.startThread({
      studentId: student?.id,
      studentName: student?.name || 'Student',
      courseTitle: selectedCourse,
      text: composeText.trim(),
      sender: 'instructor',
    });

    setThreads((prev) => [newThread, ...prev]);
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

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading messages..." />
        </div>
      ) : (
        <div className="edu-card grid min-h-[520px] grid-cols-1 overflow-hidden lg:grid-cols-12">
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
                  No conversations found yet.
                </li>
              ) : (
                filteredThreads.map((thread) => {
                  const isSelected = activeThread?.id === thread.id;
                  const lastMsg = thread.messages?.[thread.messages.length - 1];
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
                          {thread.unreadForInstructor && (
                            <span
                              className="h-2 w-2 rounded-full bg-primary"
                              aria-label="Unread"
                            />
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
                  {(activeThread.messages || []).map((msg) => {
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
                Select a conversation or click &ldquo;Message Student&rdquo; to start one.
              </div>
            )}
          </section>
        </div>
      )}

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
              {students.map((s) => (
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
              value={courseTitle || courses[0]?.title || ''}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {courses.length === 0 ? (
                <option value="General Course Announcement">
                  General Course Announcement
                </option>
              ) : (
                courses.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))
              )}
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