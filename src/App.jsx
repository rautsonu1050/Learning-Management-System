import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import InstructorDashboard from '@/pages/instructor/Dashboard';
import Messages from '@/pages/instructor/Messages';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/messages" element={<Messages />} />
          <Route path="*" element={<Navigate to="/instructor/messages" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}