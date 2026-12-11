import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Lock,
  Printer,
  Share2,
} from 'lucide-react';
import Button from '@/components/common/Button';
import { CardSkeletonGrid } from '@/components/common/Skeleton';
import CertificateCanvas from '@/components/courses/CertificateCanvas';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';
import { LIVE_SYNC_EVENT } from '@/services/notificationService';
import { quizService } from '@/services/quizService';
import { studentService } from '@/services/studentService';
import {
  buildCertificateNo,
  buildQrMatrix,
  buildVerifyUrl,
  computeGrade,
  downloadCertificatePng,
  printCertificatePdf,
} from '@/utils/certificateGenerator';

export default function Certificates() {
  const { courseId } = useParams();
  const { user } = useAuth();

  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [selectedId, setSelectedId] = useState(courseId || '');
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      if (!silent) setIsLoading(true);
      try {
        const [coursesList, attempts] = await Promise.all([
          studentService.getEnrolledCourses(user),
          quizService.getStudentAttempts(user.id),
        ]);
        setEnrolledCourses(coursesList);
        setQuizResults(Array.isArray(attempts) ? attempts : []);
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    loadData();
    const handleSync = () => loadData({ silent: true });
    window.addEventListener(LIVE_SYNC_EVENT, handleSync);
    window.addEventListener('focus', handleSync);
    return () => {
      window.removeEventListener(LIVE_SYNC_EVENT, handleSync);
      window.removeEventListener('focus', handleSync);
    };
  }, [loadData]);

  const completedCourses = useMemo(
    () => enrolledCourses.filter((c) => Number(c.progress || 0) >= 100),
    [enrolledCourses]
  );
  const inProgressCourses = useMemo(
    () => enrolledCourses.filter((c) => Number(c.progress || 0) < 100),
    [enrolledCourses]
  );

  useEffect(() => {
    if (courseId) {
      setSelectedId(courseId);
    } else if (!selectedId && completedCourses.length > 0) {
      setSelectedId(completedCourses[0].id);
    }
  }, [courseId, selectedId, completedCourses]);

  const bestQuizScoreByCourse = useMemo(() => {
    const map = new Map();
    quizResults.forEach((att) => {
      const prev = map.get(att.courseId) ?? -1;
      const pct = Number(att.percentage ?? 0);
      if (pct > prev) map.set(att.courseId, pct);
    });
    return map;
  }, [quizResults]);

  const activeCourse =
    completedCourses.find((c) => c.id === selectedId) || completedCourses[0] || null;

  const certData = useMemo(() => {
    if (!activeCourse) return null;
    const score = bestQuizScoreByCourse.get(activeCourse.id) ?? 100;
    const issuedDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    const certNo = buildCertificateNo(activeCourse.id, user?.id);
    const instructorName = activeCourse.instructorName || 'Dr. Sarah Jenkins';
    const directorName = 'Alex Johnson';
    const courseDuration = activeCourse.duration || 'Self-Paced';
    const displayScore = `${Math.round(Number(score) || 100)}%`;
    const grade = computeGrade(score);
    const verifyUrl = buildVerifyUrl({
      certNo,
      studentName: user?.name || 'Student',
      courseTitle: activeCourse.title,
      instructorName,
      issuedDate,
      grade,
      displayScore,
    });

    return {
      courseTitle: activeCourse.title,
      courseDescription:
        'with excellent performance and dedication, demonstrating a strong understanding of modern web development and the complete course curriculum.',
      studentName: user?.name || 'Student',
      instructorName,
      directorName,
      courseDuration,
      displayScore,
      grade,
      issuedDate,
      certNo,
      verifyUrl,
      qrMatrix: buildQrMatrix(verifyUrl),
    };
  }, [activeCourse, bestQuizScoreByCourse, user]);

  const handleShare = async () => {
    if (!certData) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${certData.courseTitle} — EduLearn Certificate`,
          text: `${certData.studentName} completed ${certData.courseTitle} (${certData.certNo}).`,
          url: certData.verifyUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(certData.verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="My Certificates"
        subtitle="Preview, download, print, or share your verified EduLearn completion certificates."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'Certificates' },
        ]}
      />

      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : completedCourses.length === 0 ? (
        <div className="edu-card flex flex-col items-center gap-4 p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EBFF] text-[#5428D8]">
            <Award size={28} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-heading">No certificates unlocked yet</h2>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              Complete 100% of a course&apos;s lessons to automatically unlock your verified
              EduLearn Certificate of Completion.
            </p>
          </div>
          <Link to="/student/my-learning">
            <Button variant="primary">Continue Learning</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Earned & In-Progress Certificates */}
          <aside className="space-y-4 xl:col-span-4">
            <section className="edu-card p-6 space-y-3">
              <h2 className="text-base font-bold text-heading">
                Earned Certificates ({completedCourses.length})
              </h2>
              <ul className="space-y-2.5">
                {completedCourses.map((course) => {
                  const active = activeCourse?.id === course.id;
                  return (
                    <li key={course.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(course.id)}
                        className={[
                          'flex w-full items-start gap-3 rounded-[12px] border p-3.5 text-left transition-all',
                          active
                            ? 'border-[#5428D8] bg-[#F0EBFF]/70 shadow-xs'
                            : 'border-border bg-surface hover:border-[#CBD5E1]',
                        ].join(' ')}
                      >
                        <CheckCircle2
                          size={18}
                          className="mt-0.5 shrink-0 text-success"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-heading">
                            {course.title}
                          </p>
                          <p className="mt-0.5 text-xs text-text-secondary">
                            {course.instructorName} &bull; {course.duration}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {inProgressCourses.length > 0 && (
              <section className="edu-card p-6 space-y-3">
                <h2 className="text-sm font-bold text-heading">
                  In Progress ({inProgressCourses.length})
                </h2>
                <ul className="space-y-2">
                  {inProgressCourses.map((course) => (
                    <li
                      key={course.id}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-background/60 px-3.5 py-2.5 text-xs"
                    >
                      <span className="flex items-center gap-2 truncate text-text-primary">
                        <Lock size={13} className="shrink-0 text-text-muted" aria-hidden="true" />
                        <span className="truncate font-medium">{course.title}</span>
                      </span>
                      <Link
                        to={`/student/courses/${course.id}/learn`}
                        className="shrink-0 font-semibold text-primary hover:underline"
                      >
                        {course.progress}%
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>

          {/* Right: Full Certificate Preview & Actions */}
          <section className="space-y-4 xl:col-span-8">
            {certData && (
              <div className="edu-card p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Certificate No: {certData.certNo}
                    </p>
                    <h2 className="text-lg font-bold text-heading">
                      {certData.courseTitle}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={copied ? <Check size={14} /> : <Share2 size={14} />}
                      onClick={handleShare}
                    >
                      {copied ? 'Link Copied' : 'Share'}
                    </Button>
                    <a href={certData.verifyUrl} target="_blank" rel="noreferrer">
                      <Button size="sm" variant="outline" leftIcon={<ExternalLink size={14} />}>
                        Verify
                      </Button>
                    </a>
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Printer size={14} />}
                      onClick={() => printCertificatePdf(certData)}
                    >
                      Print / PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      leftIcon={<Download size={14} />}
                      onClick={() => downloadCertificatePng(certData)}
                    >
                      Download PNG
                    </Button>
                  </div>
                </div>

                <CertificateCanvas {...certData} />
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}