import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import Analytics from '@/pages/instructor/Analytics';
import InstructorDashboard from '@/pages/instructor/Dashboard';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/analytics" element={<Analytics />} />
          <Route path="*" element={<Navigate to="/instructor/analytics" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}