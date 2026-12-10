import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LessonForm from '@/components/courses/LessonForm';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';

const SAMPLE_MODULES = [
  { id: 'mod-1', title: 'Module 1: Foundations' },
  { id: 'mod-2', title: 'Module 2: State & Routing' },
];

function LessonFormPreview() {
  const [savedLessons, setSavedLessons] = useState([]);

  const handleAddLesson = async (lessonData) => {
    setSavedLessons((prev) => [
      { id: `les-${Date.now()}`, ...lessonData },
      ...prev,
    ]);
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="LessonForm Component Preview"
        subtitle="Stage 5 Live Preview — Add lessons and see live validation & output"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="edu-card p-6">
          <LessonForm modules={SAMPLE_MODULES} onSubmit={handleAddLesson} />
        </section>

        <section className="edu-card space-y-3 p-6">
          <h2 className="text-base font-semibold text-heading">
            Submitted Lessons ({savedLessons.length})
          </h2>
          {savedLessons.length === 0 ? (
            <p className="text-sm text-text-secondary">
              Submit the form on the left to inspect added lessons here.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {savedLessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className="rounded-[10px] border border-border bg-background p-3.5 text-sm"
                >
                  <p className="font-semibold text-heading">{lesson.title}</p>
                  <p className="text-xs text-text-secondary">
                    Duration: {lesson.duration}
                    {lesson.resourceName ? ` · Resource: ${lesson.resourceName}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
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
          <Route path="*" element={<LessonFormPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}