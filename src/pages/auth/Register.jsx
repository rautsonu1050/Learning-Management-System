import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import Button from '@/components/common/Button';
import useAuth from '@/hooks/useAuth';
import { getRoleHomePath } from '@/routes/ProtectedRoute';
import { USER_ROLES } from '@/utils/constants';

const ROLE_OPTIONS = [
  {
    value: USER_ROLES.STUDENT,
    label: 'Student',
    description: 'Enroll in courses, watch lessons & take quizzes',
    icon: BookOpen,
  },
  {
    value: USER_ROLES.INSTRUCTOR,
    label: 'Instructor',
    description: 'Create courses, upload lessons & track analytics',
    icon: GraduationCap,
  },
];

export default function Register() {
  const { register: registerUser, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState(USER_ROLES.STUDENT);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = watch('password');

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRoleHomePath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const onSubmit = async ({ name, email, password }) => {
    setAuthError('');
    try {
      const createdUser = await registerUser({
        name,
        email,
        password,
        role: selectedRole,
      });
      navigate(getRoleHomePath(createdUser.role), { replace: true });
    } catch (error) {
      setAuthError(error.message || 'Registration failed. Please try again.');
    }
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
          <h1 className="text-3xl font-bold leading-tight text-white">
            Start teaching or learning on EduLearn in minutes.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#94A3B8]">
            Choose your role to unlock a tailored workspace built for modern online education.
          </p>

          <ul className="space-y-3 text-sm text-[#E2E8F0]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="shrink-0 text-[#4ADE80]" aria-hidden="true" />
              <span>Structured modules, video lessons, and interactive quizzes</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="shrink-0 text-[#4ADE80]" aria-hidden="true" />
              <span>Real-time student progress and enrollment analytics</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="shrink-0 text-[#4ADE80]" aria-hidden="true" />
              <span>Clean role-based dashboard designed for focus</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#64748B]">
          &copy; {new Date().getFullYear()} EduLearn LMS. Built for modern education.
        </p>
      </aside>

      {/* Right Register Form Panel */}
      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-center gap-2.5 lg:hidden">
            <img src="/logo.svg" alt="EduLearn logo" width={36} height={36} />
            <span className="text-xl font-bold text-heading">EduLearn</span>
          </div>

          <div className="edu-card rounded-[14px] p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-heading">Create your account</h2>
              <p className="mt-1 text-sm text-text-secondary">
                Select your role and fill in your details to get started.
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
              {/* Role Selection */}
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-heading">I want to join as</legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = selectedRole === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedRole(option.value)}
                        className={[
                          'flex flex-col items-start rounded-[10px] border p-3 text-left transition-colors duration-150',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none',
                          isSelected
                            ? 'border-primary bg-[#EEF2FF] text-heading'
                            : 'border-border bg-surface text-text-secondary hover:bg-background',
                        ].join(' ')}
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <Icon
                            size={16}
                            className={isSelected ? 'text-primary' : 'text-text-muted'}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-semibold text-heading">
                            {option.label}
                          </span>
                        </div>
                        <span className="text-xs leading-snug text-text-secondary">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Full Name */}
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-1.5 block text-sm font-medium text-heading"
                >
                  Full name
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                    <User size={16} aria-hidden="true" />
                  </span>
                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Rivera"
                    aria-invalid={errors.name ? 'true' : 'false'}
                    aria-describedby={errors.name ? 'register-name-error' : undefined}
                    className={[
                      'h-[42px] w-full rounded-[10px] border bg-surface pl-10 pr-3.5 text-sm text-text-primary placeholder:text-text-muted',
                      'focus:outline-none focus:ring-2',
                      errors.name
                        ? 'border-danger focus:border-danger focus:ring-danger/20'
                        : 'border-border focus:border-primary focus:ring-primary/20',
                    ].join(' ')}
                    {...register('name', {
                      required: 'Full name is required.',
                      minLength: {
                        value: 2,
                        message: 'Name must be at least 2 characters.',
                      },
                    })}
                  />
                </div>
                {errors.name && (
                  <p id="register-name-error" className="mt-1.5 text-xs font-medium text-danger">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-sm font-medium text-heading"
                >
                  Email address
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                    <Mail size={16} aria-hidden="true" />
                  </span>
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={errors.email ? 'true' : 'false'}
                    aria-describedby={errors.email ? 'register-email-error' : undefined}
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
                  <p id="register-email-error" className="mt-1.5 text-xs font-medium text-danger">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-sm font-medium text-heading"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                    <Lock size={16} aria-hidden="true" />
                  </span>
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    aria-invalid={errors.password ? 'true' : 'false'}
                    aria-describedby={errors.password ? 'register-password-error' : undefined}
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
                        value: 8,
                        message: 'Password must be at least 8 characters.',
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
                  <p id="register-password-error" className="mt-1.5 text-xs font-medium text-danger">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-1.5 block text-sm font-medium text-heading"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                    <Lock size={16} aria-hidden="true" />
                  </span>
                  <input
                    id="register-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    aria-invalid={errors.confirmPassword ? 'true' : 'false'}
                    aria-describedby={
                      errors.confirmPassword ? 'register-confirm-error' : undefined
                    }
                    className={[
                      'h-[42px] w-full rounded-[10px] border bg-surface pl-10 pr-3.5 text-sm text-text-primary placeholder:text-text-muted',
                      'focus:outline-none focus:ring-2',
                      errors.confirmPassword
                        ? 'border-danger focus:border-danger focus:ring-danger/20'
                        : 'border-border focus:border-primary focus:ring-primary/20',
                    ].join(' ')}
                    {...register('confirmPassword', {
                      required: 'Please confirm your password.',
                      validate: (val) => val === passwordValue || 'Passwords do not match.',
                    })}
                  />
                </div>
                {errors.confirmPassword && (
                  <p id="register-confirm-error" className="mt-1.5 text-xs font-medium text-danger">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <Button type="submit" fullWidth isLoading={isSubmitting}>
                {isSubmitting ? 'Creating account...' : 'Create account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-text-secondary">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-primary hover:text-primary-hover hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}