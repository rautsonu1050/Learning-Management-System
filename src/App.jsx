import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentTable from '@/components/students/StudentTable';
import { AuthProvider } from '@/context/AuthContext';
import { INITIAL_STUDENTS } from '@/data/students';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

function StudentTablePreview() {
  return (
    <DashboardLayout>
      <PageHeader
        title="StudentTable Component Preview"
        subtitle="Stage 8 Live Preview — Responsive Enrolled Student Table"
      />
      <StudentTable students={INITIAL_STUDENTS} />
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
          <Route path="*" element={<StudentTablePreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}