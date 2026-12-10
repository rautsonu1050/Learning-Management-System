import { Link } from 'react-router-dom';
import { Award, BookOpen, Calendar, CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import Button from '@/components/common/Button';
import { STATUS_STYLES } from '@/utils/constants';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'ST'
  );
}

export default function StudentDetails({ student, enrolledCourses = [] }) {
  if (!student) return null;
  const statusStyle = STATUS_STYLES[student.status] || STATUS_STYLES.info;

  return (
    <div className="space-y-6">
      {/* Profile Summary Card */}
      <section className="edu-card flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-lg font-bold text-primary">
            {getInitials(student.name)}
          </span>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-heading">{student.name}</h2>
              <span
                style={{
                  color: statusStyle.text,
                  backgroundColor: statusStyle.bg,
                  borderColor: statusStyle.border,
                }}
                className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
              >
                {statusStyle.label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Mail size={13} aria-hidden="true" />
                <span>{student.email}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} aria-hidden="true" />
                <span>Joined {formatDate(student.joinedAt)}</span>
              </span>
              <span>Active {formatRelativeTime(student.lastActiveAt)}</span>
            </div>
          </div>
        </div>

        <Link to="/instructor/messages">
          <Button variant="outline" size="sm" leftIcon={<MessageSquare size={15} />}>
            Message Student
          </Button>
        </Link>
      </section>

      {/* Metrics Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="edu-card p-5">
          <p className="flex items-center gap-2 text-xs font-medium text-text-secondary">
            <BookOpen size={14} className="text-primary" aria-hidden="true" />
            <span>Overall Progress</span>
          </p>
          <p className="mt-2 text-2xl font-bold text-heading tabular-nums">
            {student.progress}%
          </p>
        </div>

        <div className="edu-card p-5">
          <p className="flex items-center gap-2 text-xs font-medium text-text-secondary">
            <CheckCircle2 size={14} className="text-success" aria-hidden="true" />
            <span>Lessons Completed</span>
          </p>
          <p className="mt-2 text-2xl font-bold text-heading tabular-nums">
            {student.completedLessons} / {student.totalLessons}
          </p>
        </div>

        <div className="edu-card p-5">
          <p className="flex items-center gap-2 text-xs font-medium text-text-secondary">
            <Award size={14} className="text-secondary" aria-hidden="true" />
            <span>Average Quiz Score</span>
          </p>
          <p className="mt-2 text-2xl font-bold text-heading tabular-nums">
            {student.avgQuizScore}%
          </p>
        </div>
      </section>

      {/* Enrolled Courses */}
      <section className="edu-card space-y-4 p-6">
        <h3 className="text-base font-semibold text-heading">
          Enrolled Courses ({enrolledCourses.length})
        </h3>
        {enrolledCourses.length === 0 ? (
          <p className="text-sm text-text-secondary">No enrolled courses recorded.</p>
        ) : (
          <ul className="space-y-3">
            {enrolledCourses.map((course) => (
              <li
                key={course.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-border bg-background/60 p-4"
              >
                <div>
                  <Link
                    to={`/instructor/courses/${course.id}`}
                    className="text-sm font-semibold text-heading hover:text-primary"
                  >
                    {course.title}
                  </Link>
                  <p className="text-xs text-text-secondary">
                    {course.category} &middot; {course.level}
                  </p>
                </div>

                <Link to={`/instructor/courses/${course.id}`}>
                  <Button size="sm" variant="outline">
                    Inspect Course
                  </Button>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}