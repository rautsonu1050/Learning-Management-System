import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import QuizCard from '@/components/quizzes/QuizCard';
import useCourses from '@/hooks/useCourses';
import { quizService } from '@/services/quizService';

export default function Quizzes() {
  const { courses } = useCourses();
  const [quizzes, setQuizzes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [quizToDelete, setQuizToDelete] = useState(null);

  const loadQuizzes = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await quizService.getQuizzes();
      setQuizzes(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  const courseTitleMap = useMemo(() => {
    const map = new Map();
    courses.forEach((course) => map.set(course.id, course.title));
    return map;
  }, [courses]);

  const filteredQuizzes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      const matchesQuery =
        !normalized ||
        quiz.title.toLowerCase().includes(normalized) ||
        (courseTitleMap.get(quiz.courseId) || '').toLowerCase().includes(normalized);
      const matchesCourse = courseFilter === 'all' || quiz.courseId === courseFilter;
      return matchesQuery && matchesCourse;
    });
  }, [quizzes, query, courseFilter, courseTitleMap]);

  const handleConfirmDelete = async () => {
    if (!quizToDelete) return;
    await quizService.deleteQuiz(quizToDelete.id);
    setQuizzes((prev) => prev.filter((q) => q.id !== quizToDelete.id));
    setQuizToDelete(null);
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Course Quizzes"
        subtitle="Create assessments, manage question banks, and set passing thresholds."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Quizzes' },
        ]}
        actions={
          <Link to="/instructor/quizzes/create">
            <Button variant="primary" leftIcon={<Plus size={16} />}>
              Create Quiz
            </Button>
          </Link>
        }
      />

      <section className="edu-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search quizzes by title or course..."
          ariaLabel="Search instructor quizzes"
          className="sm:max-w-xs"
        />

        <select
          aria-label="Filter quizzes by course"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">All Courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </section>

      {isLoading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading quizzes..." />
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="edu-card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-base font-semibold text-heading">No quizzes found</p>
          <p className="text-sm text-text-secondary">
            Create a quiz to assess student comprehension across your courses.
          </p>
          <Link to="/instructor/quizzes/create">
            <Button variant="primary" leftIcon={<Plus size={15} />}>
              Create Quiz
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <QuizCard
              key={quiz.id}
              quiz={quiz}
              courseTitle={courseTitleMap.get(quiz.courseId) || 'Course Assessment'}
              mode="instructor"
              onDelete={setQuizToDelete}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(quizToDelete)}
        onClose={() => setQuizToDelete(null)}
        title="Delete Quiz"
        description="Students will no longer be able to take this assessment."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setQuizToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Delete Quiz
            </Button>
          </>
        }
      >
        <p>
          Are you sure you want to delete{' '}
          <span className="font-semibold text-heading">{quizToDelete?.title}</span>?
        </p>
      </Modal>
    </DashboardLayout>
  );
}