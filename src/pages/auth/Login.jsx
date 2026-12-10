import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import Button from '@/components/common/Button';
import useAuth from '@/hooks/useAuth';
import { getRoleHomePath } from '@/routes/ProtectedRoute';
import { DEMO_ACCOUNTS } from '@/services/authService';
import { USER_ROLES } from '@/utils/constants';

export default function Login() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      const target = location.state?.from?.pathname || getRoleHomePath(user.role);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, location.state, navigate]);

  const onSubmit = async (formData) => {
    setAuthError('');
    try {
      const loggedInUser = await login(formData);
      const target = location.state?.from?.pathname || getRoleHomePath(loggedInUser.role);
      navigate(target, { replace: true });
    } catch (error) {
      setAuthError(error.message || 'Unable to sign in. Please try again.');
    }
  };

  const handleDemoFill = (account) => {
    setAuthError('');
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
  };

  return (
    <main className="flex min-h-screen bg-background">
      {/* Left Brand Panel (Desktop) */}
      <aside className="hidden w-5/12 flex-col justify-between bg-sidebar p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="EduLearn logo" width={40} height={40} />
          <span className="text-xl font-bold tracking-tight">EduLearn</span>
        </div>

        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#E2E8F0]">
            <ShieldCheck size={14} className="text-[#A78BFA]" aria-hidden="true" />
            <span>Role-Based LMS Platform</span>
          </span>

          <h1 className="text-3xl font-bold leading-tight text-white">
            Empowering instructors and accelerating student mastery.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#94A3B8]">
            Create structured courses, deliver interactive video lessons and quizzes, and track
            real-time learning progress in one unified workspace.
          </p>

          <div className="grid gap-3 pt-2">
            <div className="flex items-center gap-3 rounded-[12px] border border-white/10 bg-white/5 p-3.5">
              <GraduationCap size={20} className="shrink-0 text-[#818CF8]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-white">Instructor Studio</p>
                <p className="text-xs text-[#94A3B8]">
                  Manage courses, modules, quizzes, and student analytics.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-[12px] border border-white/10 bg-white/5 p-3.5">
              <BookOpen size={20} className="shrink-0 text-[#A78BFA]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-white">Student Learning Hub</p>
                <p className="text-xs text-[#94A3B8]">
                  Browse courses, watch lessons, and track quiz scores.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          &copy; {new Date().getFullYear()} EduLearn LMS. Built for modern education.
        </p>
      </aside>

      {/* Right Login Form Panel */}
      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-12">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Brand Header */}
          <div className="flex items-center justify-center gap-2.5 lg:hidden">
            <img src="/logo.svg" alt="EduLearn logo" width={36} height={36} />
            <span className="text-xl font-bold text-heading">EduLearn</span>
          </div>

          <div className="edu-card rounded-[14px] p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-heading">Welcome back</h2>
              <p className="mt-1 text-sm text-text-secondary">
                Sign in to access your instructor or student dashboard.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B91C1C]"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-medium text-heading"
                >
                  Email address
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                    <Mail size={16} aria-hidden="true" />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={errors.email ? 'true' : 'false'}
                    aria-describedby={errors.email ? 'login-email-error' : undefined}
                    className={[
                      'h-[42px] w-full rounded-[10px] border bg-surface pl-10 pr-3.5 text-sm text-text-primary placeholder:text-text-muted',
                      'focus:outline-none focus:ring-2',
                      errors.email
                        ? 'border-danger focus:border-danger focus:ring-danger/20'
                        : 'border-border focus:border-primary focus:ring-primary/20',
                    ].join(' ')}
                    {...register('email', {
                      required: 'Email address is required.',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email address.',
                      },
                    })}
                  />
                </div>
                {errors.email && (
                  <p id="login-email-error" className="mt-1.5 text-xs font-medium text-danger">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-medium text-heading"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                    <Lock size={16} aria-hidden="true" />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={errors.password ? 'true' : 'false'}
                    aria-describedby={errors.password ? 'login-password-error' : undefined}
                    className={[
                      'h-[42px] w-full rounded-[10px] border bg-surface pl-10 pr-11 text-sm text-text-primary placeholder:text-text-muted',
                      'focus:outline-none focus:ring-2',
                      errors.password
                        ? 'border-danger focus:border-danger focus:ring-danger/20'
                        : 'border-border focus:border-primary focus:ring-primary/20',
                    ].join(' ')}
                    {...register('password', {
                      required: 'Password is required.',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters.',
                      },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-1.5 my-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors duration-150 hover:bg-[#F1F5F9] hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
                  >
                    {showPassword ? (
                      <EyeOff size={16} aria-hidden="true" />
                    ) : (
                      <Eye size={16} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="login-password-error" className="mt-1.5 text-xs font-medium text-danger">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button type="submit" fullWidth isLoading={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            {/* Clearly labeled Demo Mode quick-fill */}
            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
                Demo Mode — Quick Fill Credentials
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => handleDemoFill(account)}
                    className="flex flex-col items-start rounded-[10px] border border-border bg-background px-3 py-2 text-left transition-colors duration-150 hover:border-primary/50 hover:bg-[#EEF2FF]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
                  >
                    <span className="text-xs font-semibold text-heading">
                      {account.role === USER_ROLES.INSTRUCTOR
                        ? 'Demo Instructor'
                        : 'Demo Student'}
                    </span>
                    <span className="truncate text-[11px] text-text-secondary">
                      {account.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-text-secondary">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-primary hover:text-primary-hover hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}