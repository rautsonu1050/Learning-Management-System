import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

function StudentSidebarPreview() {
  return (
    <DashboardLayout SidebarComponent={StudentSidebar}>
      <PageHeader
        title="Student Portal Shell Preview"
        subtitle="Stage 6 Live Preview — StudentSidebar inside DashboardLayout"
      />
      <div className="edu-card p-6 text-sm text-text-secondary">
        StudentSidebar navigation and responsive mobile drawer are active. Next, we will build
        StudentNavbar and StudentDashboard.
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
          <Route path="*" element={<StudentSidebarPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}