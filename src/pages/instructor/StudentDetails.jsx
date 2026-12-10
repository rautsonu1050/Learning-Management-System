import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentDetailsView from '@/components/students/StudentDetails';
import { courseService } from '@/services/courseService';
import { studentService } from '@/services/studentService';

export default function StudentDetails() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadStudent() {
      setIsLoading(true);
      setError('');
      try {
        const [studentData, allCourses] = await Promise.all([
          studentService.getStudentById(studentId),
          courseService.getCourses(),
        ]);
        if (active) {
          setStudent(studentData);
          setCourses(allCourses);
        }
      } catch (err) {
        if (active) setError(err.message || 'Student not found.');
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadStudent();
    return () => {
      active = false;
    };
  }, [studentId]);

  const enrolledCourses = useMemo(() => {
    if (!student) return [];
    const idSet = new Set(student.enrolledCourseIds || []);
    return courses.filter((course) => idSet.has(course.id));
  }, [student, courses]);

  return (
    <DashboardLayout>
      <PageHeader
        title={student?.name || 'Student Profile'}
        subtitle="Inspect student learning milestones, completion progress, and enrolled courses."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Students', to: '/instructor/students' },
          { label: student?.name || 'Details' },
        ]}
        actions={
          <Link to="/instructor/students">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft size={15} />}>
              Back to Students
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading student profile..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-base font-semibold text-heading">{error}</p>
          <Link to="/instructor/students">
            <Button variant="outline">Back to Students</Button>
          </Link>
        </div>
      ) : (
        <StudentDetailsView student={student} enrolledCourses={enrolledCourses} />
      )}
    </DashboardLayout>
  );
}