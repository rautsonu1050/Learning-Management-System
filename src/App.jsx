import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentCard from '@/components/students/StudentCard';
import { AuthProvider } from '@/context/AuthContext';
import { INITIAL_STUDENTS } from '@/data/students';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

function StudentCardPreview() {
  return (
    <DashboardLayout>
      <PageHeader
        title="StudentCard Component Preview"
        subtitle="Stage 8 Live Preview — Instructor Student Roster Cards"
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {INITIAL_STUDENTS.map((student) => (
          <StudentCard key={student.id} student={student} />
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
          <Route path="*" element={<StudentCardPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}