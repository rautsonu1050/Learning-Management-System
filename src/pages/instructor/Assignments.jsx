import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileText, Pencil, Plus } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import useCourses from '@/hooks/useCourses';
import { communityService } from '@/services/communityService';
import { STATUS_STYLES } from '@/utils/constants';
import { formatShortDate } from '@/utils/formatDate';

export default function Assignments() {
  const { courses } = useCourses();
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [gradingItem, setGradingItem] = useState(null);
  const [scoreInput, setScoreInput] = useState('90');
  const [feedbackInput, setFeedbackInput] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCourseId, setFormCourseId] = useState('');
  const [formArtifact, setFormArtifact] = useState('assignment-brief.pdf');

  const loadAssignments = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await communityService.getAssignments();
      setAssignments(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
    window.addEventListener('storage', loadAssignments);
    return () => window.removeEventListener('storage', loadAssignments);
  }, [loadAssignments]);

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
    setScoreInput(item.score !== null && item.score !== undefined ? String(item.score) : '90');
    setFeedbackInput(item.feedback || '');
  };

  const handleSaveGrade = async () => {
    if (!gradingItem) return;
    const updated = await communityService.gradeAssignment(gradingItem.id, {
      score: scoreInput,
      feedback: feedbackInput,
    });
    setAssignments((prev) =>
      prev.map((item) => (item.id === gradingItem.id ? updated : item))
    );
    setGradingItem(null);
  };

  const openCreateModal = () => {
    setEditingAssignment(null);
    setFormTitle('');
    setFormCourseId(courses[0]?.id || '');
    setFormArtifact('assignment-brief.pdf');
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingAssignment(item);
    setFormTitle(item.title || '');
    setFormCourseId(item.courseId || courses[0]?.id || '');
    setFormArtifact(item.artifactName || 'assignment-brief.pdf');
    setIsFormOpen(true);
  };

  const handleSaveAssignment = async (event) => {
    event.preventDefault();
    if (!formTitle.trim()) return;

    const effectiveCourseId = formCourseId || courses[0]?.id || '';
    const selectedCourse = courses.find((c) => c.id === effectiveCourseId);
    const payload = {
      title: formTitle.trim(),
      courseId: selectedCourse?.id || null,
      courseTitle:
        selectedCourse?.title || editingAssignment?.courseTitle || 'General Course',
      artifactName: formArtifact.trim() || 'assignment-brief.pdf',
    };

    if (editingAssignment) {
      const updated = await communityService.updateAssignment(editingAssignment.id, payload);
      setAssignments((prev) =>
        prev.map((item) => (item.id === editingAssignment.id ? updated : item))
      );
    } else {
      const created = await communityService.createAssignment(payload);
      setAssignments((prev) => [created, ...prev]);
    }

    setIsFormOpen(false);
    setEditingAssignment(null);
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
            onClick={openCreateModal}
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

      {isLoading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading assignments..." />
        </div>
      ) : filtered.length === 0 ? (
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
                    {item.score !== null && item.score !== undefined && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                        <CheckCircle2 size={13} aria-hidden="true" />
                        <span>Score: {item.score}/100</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Pencil size={14} />}
                    onClick={() => openEditModal(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant={item.status === 'approved' ? 'outline' : 'primary'}
                    onClick={() => openGradeModal(item)}
                  >
                    {item.status === 'approved' ? 'Update Grade' : 'Grade Submission'}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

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

      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingAssignment ? 'Edit Assignment' : 'Publish New Assignment'}
        size="sm"
      >
        <form onSubmit={handleSaveAssignment} className="space-y-4">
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
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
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
            <select
              id="new-asg-course"
              value={formCourseId || courses[0]?.id || ''}
              onChange={(e) => setFormCourseId(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="new-asg-artifact"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Brief / Resource Filename or URL
            </label>
            <input
              id="new-asg-artifact"
              type="text"
              value={formArtifact}
              onChange={(e) => setFormArtifact(e.target.value)}
              placeholder="assignment-brief.pdf"
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingAssignment ? 'Save Changes' : 'Publish Assignment'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}