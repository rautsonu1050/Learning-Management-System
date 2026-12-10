import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import QuestionForm from '@/components/quizzes/QuestionForm';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

function QuestionFormPreview() {
  const [questions, setQuestions] = useState([]);

  return (
    <DashboardLayout>
      <PageHeader
        title="QuestionForm Component Preview"
        subtitle="Stage 7 Live Preview — Add multiple-choice quiz questions"
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="edu-card p-6">
          <QuestionForm
            onAddQuestion={(q) => setQuestions((prev) => [...prev, q])}
          />
        </section>

        <section className="edu-card space-y-3 p-6">
          <h2 className="text-base font-semibold text-heading">
            Added Questions ({questions.length})
          </h2>
          {questions.length === 0 ? (
            <p className="text-sm text-text-secondary">
              Add a question on the left to preview it here.
            </p>
          ) : (
            <ul className="space-y-3">
              {questions.map((q, index) => (
                <li
                  key={q.id}
                  className="rounded-[10px] border border-border bg-background p-3.5 text-sm"
                >
                  <p className="font-semibold text-heading">
                    {index + 1}. {q.prompt}
                  </p>
                  <p className="mt-1 text-xs text-[#15803D]">
                    Correct answer: {q.options[q.correctIndex]}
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
          <Route path="*" element={<QuestionFormPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}