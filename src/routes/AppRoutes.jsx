import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import Button from '@/components/common/Button';
import useAuth from '@/hooks/useAuth';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import CourseDetails from '@/pages/instructor/CourseDetails';
import CreateCourse from '@/pages/instructor/CreateCourse';
import InstructorDashboard from '@/pages/instructor/Dashboard';
import EditCourse from '@/pages/instructor/EditCourse';
import ManageLessons from '@/pages/instructor/ManageLessons';
import MyCourses from '@/pages/instructor/MyCourses';
import ProtectedRoute, { getRoleHomePath } from '@/routes/ProtectedRoute';
import { USER_ROLES } from '@/utils/constants';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getRoleHomePath(user.role)} replace />;
}

function RoleDestinationPlaceholder({ portalTitle, sectionName }) {
  const { user, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <section className="edu-card w-full max-w-lg space-y-5 p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#EEF2FF] text-primary">
            <ShieldCheck size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              {portalTitle}
            </p>
            <h1 className="text-xl font-bold text-heading">{sectionName}</h1>
          </div>
        </div>

        <div className="rounded-[10px] border border-border bg-background p-4 text-sm text-text-primary space-y-1">
          <p>
            Signed in as <span className="font-semibold text-heading">{user?.name}</span>
          </p>
          <p className="text-text-secondary">
            Email: {user?.email} &middot; Role:{' '}
            <span className="font-medium capitalize text-primary">{user?.role}</span>
          </p>
        </div>

        <p className="text-sm text-text-secondary">
          This route is protected and ready. Its full page will be implemented in the upcoming
          stage.
        </p>

        <Button variant="outline" leftIcon={<LogOut size={16} />} onClick={logout}>
          Sign out
        </Button>
      </section>
    </main>
  );
}

function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const homePath = isAuthenticated && user ? getRoleHomePath(user.role) : '/login';

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <section className="edu-card w-full max-w-md space-y-4 p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">404</p>
        <h1 className="text-2xl font-bold text-heading">Page not found</h1>
        <p className="text-sm text-text-secondary">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link
            to={homePath}
            className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Go to {isAuthenticated ? 'Dashboard' : 'Login'}
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Instructor Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.INSTRUCTOR]} />}>
        <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
        <Route path="/instructor/courses" element={<MyCourses />} />
        <Route path="/instructor/courses/create" element={<CreateCourse />} />
        <Route path="/instructor/courses/:courseId" element={<CourseDetails />} />
        <Route path="/instructor/courses/:courseId/edit" element={<EditCourse />} />
        <Route path="/instructor/courses/:courseId/lessons" element={<ManageLessons />} />
        <Route
          path="/instructor/*"
          element={<Navigate to="/instructor/dashboard" replace />}
        />
      </Route>

      {/* Student Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.STUDENT]} />}>
        <Route
          path="/student/dashboard"
          element={
            <RoleDestinationPlaceholder
              portalTitle="Student Portal"
              sectionName="Student Dashboard (Coming in Stage 6)"
            />
          }
        />
        <Route
          path="/student/*"
          element={<Navigate to="/student/dashboard" replace />}
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}