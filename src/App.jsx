import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LayoutGrid, Table2 } from 'lucide-react';
import CourseCard from '@/components/courses/CourseCard';
import CourseTable from '@/components/courses/CourseTable';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { AuthProvider } from '@/context/AuthContext';
import useCourses from '@/hooks/useCourses';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';

function CourseViewsPreview() {
  const { courses, deleteCourse } = useCourses();
  const [viewMode, setViewMode] = useState('table');

  return (
    <DashboardLayout>
      <PageHeader
        title="CourseTable & CourseCard Preview"
        subtitle="Stage 5 Live Preview — Switch between Table and Grid views"
        actions={
          <div className="inline-flex rounded-[10px] border border-border bg-surface p-1">
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              className={[
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                viewMode === 'table'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-heading',
              ].join(' ')}
            >
              <Table2 size={14} aria-hidden="true" />
              <span>Table</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={[
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                viewMode === 'grid'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-heading',
              ].join(' ')}
            >
              <LayoutGrid size={14} aria-hidden="true" />
              <span>Grid</span>
            </button>
          </div>
        }
      />

      {viewMode === 'table' ? (
        <CourseTable courses={courses} onDelete={(item) => deleteCourse(item.id)} />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              mode="instructor"
              onDelete={(item) => deleteCourse(item.id)}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="*" element={<CourseViewsPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}