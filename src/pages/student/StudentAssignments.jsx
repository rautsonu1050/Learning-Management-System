import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileText, Upload } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { communityService } from '@/services/communityService';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { STATUS_STYLES } from '@/utils/constants';
import { formatShortDate } from '@/utils/formatDate';

export default function StudentAssignments() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [activeAssignment, setActiveAssignment] = useState(null);
  const [artifactInput, setArtifactInput] = useState('');

  const loadAssignments = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setIsLoading(true);
    }
    try {
      const list = await communityService.getAssignments();
      setAssignments(list);
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadAssignments();
    const handleSync = () => loadAssignments({ silent: true });
    window.addEventListener(LIVE_SYNC_EVENT, handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(LIVE_SYNC_EVENT, handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [loadAssignments]);

  const studentAssignments = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const studentName = (user?.name || '').toLowerCase();

    return assignments.filter((item) => {
      const isPublishedOrMine =
        item.studentName === 'Unassigned (Published Prompt)' ||
        item.studentName?.toLowerCase() === studentName ||
        item.studentId === user?.id;

      if (!isPublishedOrMine) return false;

      const matchesQuery =
        !normalized ||
        item.title.toLowerCase().includes(normalized) ||
        item.courseTitle.toLowerCase().includes(normalized);
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [assignments, user, query, statusFilter]);

  const handleOpenSubmit = (item) => {
    setActiveAssignment(item);
    setArtifactInput(item.artifactName || '');
  };

  const handleConfirmSubmit = async (event) => {
    event.preventDefault();
    if (!activeAssignment || !artifactInput.trim()) return;

    const updatedItem = await communityService.submitAssignment(
      activeAssignment.id,
      artifactInput.trim(),
      user
    );
    setAssignments((prev) =>
      prev.map((item) => (item.id === activeAssignment.id ? updatedItem : item))
    );
    setActiveAssignment(null);
  };

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="My Assignments"
        subtitle="View instructor assignments, submit your work, and check grades & feedback."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'Assignments' },
        ]}
      />

      <section className="edu-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search assignments by title or course..."
          ariaLabel="Search student assignments"
          className="sm:max-w-xs"
        />

        <select
          aria-label="Filter assignments by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">All Assignments</option>
          <option value="pending">Pending Review</option>
          <option value="approved">Graded</option>
        </select>
      </section>

      {isLoading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading assignments..." />
        </div>
      ) : studentAssignments.length === 0 ? (
        <div className="edu-card p-10 text-center text-sm text-text-secondary">
          No assignments have been published yet.
        </div>
      ) : (
        <div className="space-y-3">
          {studentAssignments.map((item) => {
            const isGraded = item.status === 'approved';
            const isUnassignedPrompt =
              item.studentName === 'Unassigned (Published Prompt)';
            const style = isGraded ? STATUS_STYLES.approved : STATUS_STYLES.pending;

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
                      {isGraded
                        ? 'Graded'
                        : isUnassignedPrompt
                          ? 'Open to Submit'
                          : 'Submitted · Pending'}
                    </span>
                  </div>

                  <p className="text-xs text-text-secondary">
                    {item.courseTitle} &middot; Updated {formatShortDate(item.submittedAt)}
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

                  {item.feedback && (
                    <p className="mt-2 rounded-[10px] bg-background p-3 text-xs text-text-primary">
                      <span className="font-semibold text-primary">Instructor Feedback: </span>
                      {item.feedback}
                    </p>
                  )}
                </div>

                {!isGraded && (
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<Upload size={14} />}
                    onClick={() => handleOpenSubmit(item)}
                  >
                    {isUnassignedPrompt ? 'Submit Work' : 'Update Submission'}
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeAssignment)}
        onClose={() => setActiveAssignment(null)}
        title="Submit Assignment"
        description={activeAssignment?.title}
        size="sm"
      >
        <form onSubmit={handleConfirmSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="student-artifact-input"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Submission Filename or Repository URL
            </label>
            <input
              id="student-artifact-input"
              type="text"
              required
              value={artifactInput}
              onChange={(e) => setArtifactInput(e.target.value)}
              placeholder="e.g., https://github.com/student/react-lab or lab.zip"
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setActiveAssignment(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Assignment
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}