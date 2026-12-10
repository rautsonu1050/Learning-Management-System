import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Layers } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CourseForm from '@/components/courses/CourseForm';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { courseService } from '@/services/courseService';

export default function EditCourse() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let isActive = true;

    async function loadCourse() {
      setIsLoading(true);
      setError('');
      try {
        const result = await courseService.getCourseById(courseId);
        if (isActive) {
          setCourse(result);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || 'Course not found.');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadCourse();
    return () => {
      isActive = false;
    };
  }, [courseId]);

  const handleUpdate = async (values) => {
    setSubmitError('');
    try {
      await courseService.updateCourse(courseId, values);
      navigate(`/instructor/courses/${courseId}`, { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Unable to update course.');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title={course ? `Edit: ${course.title}` : 'Edit Course'}
        subtitle="Update course details, pricing, publish status, and cover image."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'My Courses', to: '/instructor/courses' },
          { label: 'Edit Course' },
        ]}
        actions={
          course && (
            <Link to={`/instructor/courses/${course.id}/lessons`}>
              <Button variant="outline" leftIcon={<Layers size={16} />}>
                Manage Lessons
              </Button>
            </Link>
          )
        }
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading course details..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-base font-semibold text-heading">{error}</p>
          <Link to="/instructor/courses">
            <Button variant="outline">Back to My Courses</Button>
          </Link>
        </div>
      ) : (
        <>
          {submitError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]"
            >
              <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <section className="edu-card p-6">
            <CourseForm
              initialValues={course}
              submitLabel="Save Changes"
              onSubmit={handleUpdate}
              onCancel={() => navigate(`/instructor/courses/${courseId}`)}
            />
          </section>
        </>
      )}
    </DashboardLayout>
  );
}