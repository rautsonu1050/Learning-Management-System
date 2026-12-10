import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import CourseForm from '@/components/courses/CourseForm';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import useAuth from '@/hooks/useAuth';
import { courseService } from '@/services/courseService';

export default function CreateCourse() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState('');

  const handleCreate = async (values) => {
    setSubmitError('');
    try {
      const createdCourse = await courseService.createCourse(values, user);
      navigate(`/instructor/courses/${createdCourse.id}/lessons`, { replace: true });
    } catch (error) {
      setSubmitError(error.message || 'Unable to create course. Please try again.');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Create New Course"
        subtitle="Add your course details, pricing, and thumbnail, then build your modules and lessons."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'My Courses', to: '/instructor/courses' },
          { label: 'Create Course' },
        ]}
      />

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
          submitLabel="Create & Add Lessons"
          onSubmit={handleCreate}
          onCancel={() => navigate('/instructor/courses')}
        />
      </section>
    </DashboardLayout>
  );
}