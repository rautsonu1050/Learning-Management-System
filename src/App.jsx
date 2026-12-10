import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import CreateQuiz from '@/pages/instructor/CreateQuiz';
import InstructorDashboard from '@/pages/instructor/Dashboard';
import Quizzes from '@/pages/instructor/Quizzes';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/quizzes" element={<Quizzes />} />
          <Route path="/instructor/quizzes/create" element={<CreateQuiz />} />
          <Route path="*" element={<Navigate to="/instructor/quizzes/create" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}