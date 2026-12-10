import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageSquarePlus, Send } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import useCourses from '@/hooks/useCourses';
import { communityService } from '@/services/communityService';
import { formatRelativeTime } from '@/utils/formatDate';

export default function StudentMessages() {
  const { user } = useAuth();
  const { courses } = useCourses();

  const [threads, setThreads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [draft, setDraft] = useState('');
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newMessageText, setNewMessageText] = useState('');

  const loadThreads = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await communityService.getThreads();
      setThreads(list);
      setSelectedId((prev) => prev || list[0]?.id || '');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadThreads();
    window.addEventListener('storage', loadThreads);
    return () => window.removeEventListener('storage', loadThreads);
  }, [loadThreads]);

  const studentThreads = useMemo(() => {
    const name = (user?.name || '').toLowerCase();
    return threads.filter(
      (t) =>
        t.studentId === user?.id ||
        (name && t.studentName?.toLowerCase() === name)
    );
  }, [threads, user]);

  const activeThread =
    studentThreads.find((t) => t.id === selectedId) || studentThreads[0] || null;

  const handleSendReply = async (event) => {
    event.preventDefault();
    if (!activeThread || !draft.trim()) return;

    const updated = await communityService.replyThread(activeThread.id, {
      text: draft.trim(),
      sender: 'student',
    });
    if (updated) {
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? updated : t))
      );
    }
    setDraft('');
  };

  const handleStartThread = async (event) => {
    event.preventDefault();
    if (!newMessageText.trim()) return;

    const courseLabel =
      newCourseTitle || courses[0]?.title || 'General Course Question';

    const newThread = await communityService.startThread({
      studentId: user?.id,
      studentName: user?.name || 'Student',
      courseTitle: courseLabel,
      text: newMessageText.trim(),
      sender: 'student',
    });

    setThreads((prev) => [newThread, ...prev]);
    setSelectedId(newThread.id);
    setNewMessageText('');
    setIsNewOpen(false);
  };

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="Messages"
        subtitle="Ask questions and view replies sent by your course instructor."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'Messages' },
        ]}
        actions={
          <Button
            variant="primary"
            leftIcon={<MessageSquarePlus size={16} />}
            onClick={() => setIsNewOpen(true)}
          >
            Message Instructor
          </Button>
        }
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading messages..." />
        </div>
      ) : (
        <div className="edu-card grid min-h-[500px] grid-cols-1 overflow-hidden lg:grid-cols-12">
          <aside className="border-b border-border lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="border-b border-border px-4 py-3.5">
              <h2 className="text-sm font-semibold text-heading">Conversations</h2>
            </div>

            {studentThreads.length === 0 ? (
              <div className="p-6 text-center text-xs text-text-secondary">
                No messages yet. Click &ldquo;Message Instructor&rdquo; to start a conversation.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {studentThreads.map((thread) => {
                  const isSelected = activeThread?.id === thread.id;
                  const lastMsg = thread.messages?.[thread.messages.length - 1];
                  return (
                    <li key={thread.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(thread.id)}
                        className={[
                          'flex w-full flex-col gap-1 p-4 text-left transition-colors',
                          isSelected
                            ? 'bg-[#EEF2FF]/70'
                            : 'bg-surface hover:bg-background',
                        ].join(' ')}
                      >
                        <span className="text-xs font-semibold text-primary">
                          {thread.courseTitle}
                        </span>
                        <p className="line-clamp-1 text-xs text-text-secondary">
                          {lastMsg?.sender === 'instructor' ? 'Instructor: ' : 'You: '}
                          {lastMsg?.text}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          <section className="flex flex-col lg:col-span-8">
            {activeThread ? (
              <>
                <div className="border-b border-border px-6 py-4">
                  <h2 className="text-base font-semibold text-heading">
                    {activeThread.courseTitle}
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Conversation with your instructor
                  </p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-background/50 p-6">
                  {(activeThread.messages || []).map((msg) => {
                    const isStudent = msg.sender === 'student';
                    return (
                      <div
                        key={msg.id}
                        className={[
                          'flex max-w-lg flex-col rounded-[12px] p-3.5 text-sm',
                          isStudent
                            ? 'ml-auto bg-primary text-white'
                            : 'border border-border bg-surface text-text-primary',
                        ].join(' ')}
                      >
                        <span className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-80">
                          {isStudent ? 'You' : 'Instructor'}
                        </span>
                        <p className="leading-relaxed">{msg.text}</p>
                        <span
                          className={[
                            'mt-1.5 text-[11px]',
                            isStudent ? 'text-[#E0E7FF]' : 'text-text-muted',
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
                  <label htmlFor="student-reply-input" className="sr-only">
                    Reply to instructor
                  </label>
                  <input
                    id="student-reply-input"
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message to your instructor..."
                    className="h-[42px] flex-1 rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <Button type="submit" variant="primary" leftIcon={<Send size={15} />}>
                    Send
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-text-secondary">
                Select a conversation or start a new message.
              </div>
            )}
          </section>
        </div>
      )}

      <Modal
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        title="New Message to Instructor"
        size="sm"
      >
        <form onSubmit={handleStartThread} className="space-y-4">
          <div>
            <label
              htmlFor="msg-course-select"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Course
            </label>
            <select
              id="msg-course-select"
              value={newCourseTitle || courses[0]?.title || ''}
              onChange={(e) => setNewCourseTitle(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {courses.length === 0 ? (
                <option value="General Course Question">General Course Question</option>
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
              htmlFor="msg-first-text"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Message
            </label>
            <textarea
              id="msg-first-text"
              rows={4}
              required
              value={newMessageText}
              onChange={(e) => setNewMessageText(e.target.value)}
              placeholder="Ask your question..."
              className="w-full rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsNewOpen(false)}>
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