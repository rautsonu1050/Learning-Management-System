import { Link, Navigate, Route, Routes } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import Analytics from '@/pages/instructor/Analytics';
import Assignments from '@/pages/instructor/Assignments';
import CourseDetails from '@/pages/instructor/CourseDetails';
import CreateCourse from '@/pages/instructor/CreateCourse';
import CreateQuiz from '@/pages/instructor/CreateQuiz';
import InstructorDashboard from '@/pages/instructor/Dashboard';
import EditCourse from '@/pages/instructor/EditCourse';
import ManageLessons from '@/pages/instructor/ManageLessons';
import Messages from '@/pages/instructor/Messages';
import MyCourses from '@/pages/instructor/MyCourses';
import Payments from '@/pages/instructor/Payments';
import Quizzes from '@/pages/instructor/Quizzes';
import Reviews from '@/pages/instructor/Reviews';
import InstructorSettings from '@/pages/instructor/Settings';
import StudentDetails from '@/pages/instructor/StudentDetails';
import Students from '@/pages/instructor/Students';
import LandingPage from '@/pages/public/LandingPage';
import VerifyCertificate from '@/pages/public/VerifyCertificate';
import BrowseCourses from '@/pages/student/BrowseCourses';
import Certificates from '@/pages/student/Certificates';
import MyLearning from '@/pages/student/MyLearning';
import MyProgress from '@/pages/student/MyProgress';
import ProfileSettings from '@/pages/student/ProfileSettings';
import Quiz from '@/pages/student/Quiz';
import QuizResults from '@/pages/student/QuizResults';
import StudentAssignments from '@/pages/student/StudentAssignments';
import StudentCourseDetails from '@/pages/student/StudentCourseDetails';
import StudentDashboard from '@/pages/student/StudentDashboard';
import StudentMessages from '@/pages/student/StudentMessages';
import StudentQuizzes from '@/pages/student/StudentQuizzes';
import VideoLesson from '@/pages/student/VideoLesson';
import ProtectedRoute, { getRoleHomePath } from '@/routes/ProtectedRoute';
import { USER_ROLES } from '@/utils/constants';

function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const homePath = isAuthenticated && user ? getRoleHomePath(user.role) : '/';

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
            className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Go to {isAuthenticated ? 'Dashboard' : 'Home'}
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/instructor-access" element={<Login portal={USER_ROLES.INSTRUCTOR} />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify" element={<VerifyCertificate />} />

      {/* Instructor Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.INSTRUCTOR]} />}>
        <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
        <Route path="/instructor/courses" element={<MyCourses />} />
        <Route path="/instructor/courses/create" element={<CreateCourse />} />
        <Route path="/instructor/courses/:courseId" element={<CourseDetails />} />
        <Route path="/instructor/courses/:courseId/edit" element={<EditCourse />} />
        <Route path="/instructor/courses/:courseId/lessons" element={<ManageLessons />} />
        <Route path="/instructor/students" element={<Students />} />
        <Route path="/instructor/students/:studentId" element={<StudentDetails />} />
        <Route path="/instructor/quizzes" element={<Quizzes />} />
        <Route path="/instructor/quizzes/create" element={<CreateQuiz />} />
        <Route path="/instructor/quizzes/:quizId/edit" element={<CreateQuiz />} />
        <Route path="/instructor/assignments" element={<Assignments />} />
        <Route path="/instructor/analytics" element={<Analytics />} />
        <Route path="/instructor/reviews" element={<Reviews />} />
        <Route path="/instructor/payments" element={<Payments />} />
        <Route path="/instructor/messages" element={<Messages />} />
        <Route path="/instructor/settings" element={<InstructorSettings />} />
        <Route
          path="/instructor/*"
          element={<Navigate to="/instructor/dashboard" replace />}
        />
      </Route>

      {/* Student Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.STUDENT]} />}>
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/courses" element={<BrowseCourses />} />
        <Route path="/student/courses/:courseId" element={<StudentCourseDetails />} />
        <Route path="/student/courses/:courseId/learn" element={<VideoLesson />} />
        <Route path="/student/courses/:courseId/quiz" element={<Quiz />} />
        <Route path="/student/quizzes" element={<StudentQuizzes />} />
        <Route path="/student/quizzes/:quizId" element={<Quiz />} />
        <Route path="/student/quiz-results/:attemptId" element={<QuizResults />} />
        <Route path="/student/assignments" element={<StudentAssignments />} />
        <Route path="/student/messages" element={<StudentMessages />} />
        <Route path="/student/my-learning" element={<MyLearning />} />
        <Route path="/student/progress" element={<MyProgress />} />
        <Route path="/student/certificates" element={<Certificates />} />
        <Route path="/student/certificates/:courseId" element={<Certificates />} />
        <Route path="/student/settings" element={<ProfileSettings />} />
        <Route
          path="/student/*"
          element={<Navigate to="/student/dashboard" replace />}
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}