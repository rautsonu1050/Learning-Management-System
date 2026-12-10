import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

function StudentShellPreview() {
  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="Student Portal Header & Sidebar"
        subtitle="Stage 6 Live Preview — StudentNavbar + StudentSidebar inside DashboardLayout"
      />
      <div className="edu-card p-6 text-sm text-text-secondary">
        Both StudentSidebar and StudentNavbar are ready. Next, we will build StudentDashboard,
        BrowseCourses, StudentCourseDetails, MyLearning, MyProgress, and ProfileSettings.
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
          <Route path="*" element={<StudentShellPreview />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}