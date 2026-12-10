import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import QuizCard from '@/components/quizzes/QuizCard';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import { INITIAL_QUIZZES } from '@/services/quizService';

function QuizCardPreview() {
  return (
    <DashboardLayout>
      <PageHeader
        title="QuizCard Component Preview"
        subtitle="Stage 7 Live Preview — Instructor & Student Quiz Cards"
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {INITIAL_QUIZZES.map((quiz) => (
          <QuizCard key={quiz.id} quiz={quiz} mode="instructor" />
        ))}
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
          <Route path="*" element={<QuizCardPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}