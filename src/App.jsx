import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import QuizForm from '@/components/quizzes/QuizForm';
import { AuthProvider } from '@/context/AuthContext';
import useCourses from '@/hooks/useCourses';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

function QuizFormPreview() {
  const { courses } = useCourses();
  const [savedQuiz, setSavedQuiz] = useState(null);

  return (
    <DashboardLayout>
      <PageHeader
        title="QuizForm Component Preview"
        subtitle="Stage 7 Live Preview — Build a full quiz with multiple questions"
      />
      <section className="edu-card p-6">
        <QuizForm
          courses={courses}
          onSubmit={async (payload) => {
            setSavedQuiz(payload);
          }}
        />
      </section>

      {savedQuiz && (
        <section className="edu-card space-y-2 p-5">
          <h2 className="text-sm font-semibold text-heading">Saved Quiz Preview</h2>
          <pre className="overflow-x-auto rounded-[10px] bg-background p-3 text-xs text-text-primary">
            {JSON.stringify(savedQuiz, null, 2)}
          </pre>
        </section>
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
          <Route path="*" element={<QuizFormPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}