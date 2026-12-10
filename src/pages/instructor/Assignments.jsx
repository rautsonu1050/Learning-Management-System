import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileText, Plus } from 'lucide-react';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { notificationService } from '@/services/notificationService';
import { STATUS_STYLES, USER_ROLES } from '@/utils/constants';
import { formatShortDate } from '@/utils/formatDate';

const STORAGE_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}assignments`;

const INITIAL_ASSIGNMENTS = [
  {
    id: 'asg-1',
    title: 'React 19 Context Optimization Lab',
    courseTitle: 'React 19 & Modern Frontend Architecture',
    studentName: 'Alex Rivera',
    submittedAt: '2026-12-08T14:20:00Z',
    status: 'pending',
    score: null,
    feedback: '',
    artifactName: 'context-memo-lab.zip',
  },
  {
    id: 'asg-2',
    title: 'Accessible Modal & Focus Trap Audit',
    courseTitle: 'Design Systems with Tailwind CSS v4',
    studentName: 'Maya Lin',
    submittedAt: '2026-12-07T09:15:00Z',
    status: 'approved',
    score: 96,
    feedback: 'Clean keyboard handling and ARIA attributes throughout.',
    artifactName: 'modal-accessibility-report.pdf',
  },
  {
    id: 'asg-3',
    title: 'Express JWT Middleware Implementation',
    courseTitle: 'Node.js, Express & MongoDB Backend APIs',
    studentName: 'Sofia Morales',
    submittedAt: '2026-12-06T17:40:00Z',
    status: 'pending',
    score: null,
    feedback: '',
    artifactName: 'auth-middleware.js',
  },
];

function readAssignments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ASSIGNMENTS));
      return INITIAL_ASSIGNMENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_ASSIGNMENTS;
  } catch {
    return INITIAL_ASSIGNMENTS;
  }
}

export default function Assignments() {
  const [assignments, setAssignments] = useState(readAssignments);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [gradingItem, setGradingItem] = useState(null);
  const [scoreInput, setScoreInput] = useState('90');
  const [feedbackInput, setFeedbackInput] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCourse, setNewCourse] = useState('React 19 & Modern Frontend Architecture');

  const reloadAssignments = useCallback(() => {
    setAssignments(readAssignments());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadAssignments);
    return () => window.removeEventListener('storage', reloadAssignments);
  }, [reloadAssignments]);

  const saveAssignments = (nextList) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    setAssignments(nextList);
  };

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return assignments.filter((item) => {
      const matchesQuery =
        !normalized ||
        item.title.toLowerCase().includes(normalized) ||
        item.studentName.toLowerCase().includes(normalized) ||
        item.courseTitle.toLowerCase().includes(normalized);
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [assignments, query, statusFilter]);

  const openGradeModal = (item) => {
    setGradingItem(item);
    setScoreInput(item.score !== null ? String(item.score) : '90');
    setFeedbackInput(item.feedback || '');
  };

  const handleSaveGrade = () => {
    if (!gradingItem) return;
    const numericScore = Math.min(100, Math.max(0, Number(scoreInput) || 0));
    const nextList = assignments.map((item) =>
      item.id === gradingItem.id
        ? {
            ...item,
            status: 'approved',
            score: numericScore,
            feedback: feedbackInput.trim(),
          }
        : item
    );
    saveAssignments(nextList);

    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `Assignment graded (${numericScore}/100): ${gradingItem.title}`,
      link: '/student/assignments',
    });

    setGradingItem(null);
  };

  const handleCreateAssignment = (event) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    const created = {
      id: `asg-${Date.now()}`,
      title: newTitle.trim(),
      courseTitle: newCourse,
      studentName: 'Unassigned (Published Prompt)',
      submittedAt: new Date().toISOString(),
      status: 'pending',
      score: null,
      feedback: '',
      artifactName: 'assignment-brief.pdf',
    };
    saveAssignments([created, ...assignments]);

    notificationService.push({
      targetRole: USER_ROLES.STUDENT,
      title: `New assignment posted: ${created.title}`,
      link: '/student/assignments',
    });

    setNewTitle('');
    setIsCreateOpen(false);
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Assignments"
        subtitle="Review student project submissions, publish prompts, and record grades."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Assignments' },
        ]}
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={() => setIsCreateOpen(true)}
          >
            New Assignment
          </Button>
        }
      />

      <section className="edu-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by assignment, student, or course..."
          ariaLabel="Search assignments"
          className="sm:max-w-xs"
        />

        <select
          aria-label="Filter assignments by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">All Submissions</option>
          <option value="pending">Pending Review</option>
          <option value="approved">Graded</option>
        </select>
      </section>

      {filtered.length === 0 ? (
        <div className="edu-card p-10 text-center text-sm text-text-secondary">
          No assignment submissions match your filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const style =
              item.status === 'approved' ? STATUS_STYLES.approved : STATUS_STYLES.pending;
            return (
              <article
                key={item.id}
                className="edu-card flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-semibold text-heading">{item.title}</h2>
                    <span
                      style={{
                        color: style.text,
                        backgroundColor: style.bg,
                        borderColor: style.border,
                      }}
                      className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                    >
                      {item.status === 'approved' ? 'Graded' : 'Pending Review'}
                    </span>
                  </div>

                  <p className="text-xs text-text-secondary">
                    <span className="font-medium text-heading">{item.studentName}</span>{' '}
                    &middot; {item.courseTitle} &middot; Submitted{' '}
                    {formatShortDate(item.submittedAt)}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1 rounded bg-background px-2 py-0.5">
                      <FileText size={12} aria-hidden="true" />
                      <span>{item.artifactName}</span>
                    </span>
                    {item.score !== null && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                        <CheckCircle2 size={13} aria-hidden="true" />
                        <span>Score: {item.score}/100</span>
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={item.status === 'approved' ? 'outline' : 'primary'}
                  onClick={() => openGradeModal(item)}
                >
                  {item.status === 'approved' ? 'Update Grade' : 'Grade Submission'}
                </Button>
              </article>
            );
          })}
        </div>
      )}

      {/* Grade Modal */}
      <Modal
        isOpen={Boolean(gradingItem)}
        onClose={() => setGradingItem(null)}
        title="Grade Assignment"
        description={gradingItem ? `${gradingItem.studentName} — ${gradingItem.title}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setGradingItem(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveGrade}>
              Save Grade
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="grade-score"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Score (0–100)
            </label>
            <input
              id="grade-score"
              type="number"
              min="0"
              max="100"
              value={scoreInput}
              onChange={(e) => setScoreInput(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label
              htmlFor="grade-feedback"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Instructor Feedback
            </label>
            <textarea
              id="grade-feedback"
              rows={3}
              value={feedbackInput}
              onChange={(e) => setFeedbackInput(e.target.value)}
              placeholder="Write constructive feedback for the student..."
              className="w-full rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      </Modal>

      {/* Create Assignment Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Publish New Assignment"
        size="sm"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <div>
            <label
              htmlFor="new-asg-title"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Assignment Title
            </label>
            <input
              id="new-asg-title"
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Build a Reusable Pagination Hook"
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label
              htmlFor="new-asg-course"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Course
            </label>
            <input
              id="new-asg-course"
              type="text"
              value={newCourse}
              onChange={(e) => setNewCourse(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}