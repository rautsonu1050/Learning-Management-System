import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Info,
  Loader2,
  Lock,
  Mail,
  PlayCircle,
  Trophy,
  Zap,
} from 'lucide-react';
import AuthInput from '@/components/auth/AuthInput';
import AuthLayout from '@/components/auth/AuthLayout';
import useAuth from '@/hooks/useAuth';
import { getRoleHomePath } from '@/routes/ProtectedRoute';
import { DEMO_ACCOUNTS } from '@/services/authService';
import { USER_ROLES } from '@/utils/constants';

const REMEMBER_EMAIL_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}remember_email`;

const LOGIN_FEATURES = [
  { label: 'Access your courses', icon: PlayCircle },
  { label: 'Track your progress', icon: BarChart3 },
  { label: 'Take quizzes & get certified', icon: Trophy },
];

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.7 7.6l3.2 2.3C7.8 8.1 9.7 6.8 12 6.8c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 8.3 2.6 5.1 4.7 3.7 7.6z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.4c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.9-1.7-5.7-4.1l-3.1 2.4c1.5 3.2 4.9 5.4 8.8 5.4z"
      />
      <path
        fill="#4285F4"
        d="M20.8 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.2-1 2.2-2 2.9l2.9 2.4c1.7-1.6 2.5-3.9 2.5-7.6z"
      />
    </svg>
  );
}

export default function Login({ portal = USER_ROLES.STUDENT }) {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isInstructorPortal = portal === USER_ROLES.INSTRUCTOR;

  const savedEmail = isInstructorPortal
    ? ''
    : localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [authError, setAuthError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: savedEmail,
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
    setInfoNotice('');
    try {
      if (!isInstructorPortal) {
        if (rememberMe) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, formData.email.trim());
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      }

      const loggedInUser = await login({ ...formData, portal });
      const target = location.state?.from?.pathname || getRoleHomePath(loggedInUser.role);
      navigate(target, { replace: true });
    } catch (error) {
      setAuthError(error.message || 'Unable to sign in. Please check your credentials.');
    }
  };

  const handleDemoFill = (account) => {
    setAuthError('');
    setInfoNotice('');
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
  };

  return (
    <AuthLayout
      badgeIcon={Zap}
      badgeText="Welcome to EduLearn"
      titleLine1="Welcome Back to"
      titleHighlight="EduLearn"
      description="Continue your learning journey and achieve your goals with us."
      features={LOGIN_FEATURES}
      cardIcon={Lock}
      cardTitle={isInstructorPortal ? 'Instructor Portal' : 'Login to Your Account'}
      cardSubtitle={
        isInstructorPortal
          ? 'Authorized instructor sign in only.'
          : 'Welcome back! Please login to continue.'
      }
    >
      {authError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-[12px] border border-[#F87171]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{authError}</span>
        </div>
      )}

      {infoNotice && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-[12px] border border-[#818CF8]/40 bg-[#4F46E5]/15 p-3 text-xs text-[#C7D2FE]"
        >
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{infoNotice}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthInput
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="Email address"
          error={errors.email?.message}
          registration={register('email', {
            required: 'Email address is required.',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Enter a valid email address.',
            },
          })}
        />

        <AuthInput
          label="Password"
          type="password"
          icon={Lock}
          autoComplete="current-password"
          placeholder="Password"
          error={errors.password?.message}
          registration={register('password', {
            required: 'Password is required.',
            minLength: {
              value: 6,
              message: 'Password must be at least 6 characters.',
            },
          })}
        />

        {!isInstructorPortal && (
          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#CBD5E1]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-white/25 bg-white/5 accent-[#7C3AED]"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() =>
                setInfoNotice(
                  'Password reset emails are not enabled yet. Contact your administrator or use demo student credentials below.'
                )
              }
              className="font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD] hover:underline"
            >
              Forgot password?
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/25 transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {!isInstructorPortal && (
        <>
          {/* Divider */}
          <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
            <span>OR</span>
            <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
          </div>

          {/* Google OAuth Button (Honest backend readiness handler) */}
          <button
            type="button"
            onClick={() =>
              setInfoNotice(
                'Google OAuth is ready for backend OAuth client credentials. Sign in with email & password or use Demo Quick Fill below.'
              )
            }
            className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[12px] border border-white/15 bg-white/[0.04] text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

                {/* Demo Quick-Fill Credentials */}
      <div className="mt-5 border-t border-white/10 pt-4 text-center">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          Demo Quick Fill
        </p>

        <div className="flex justify-center">
          {DEMO_ACCOUNTS.filter(
            (account) => account.role === USER_ROLES.STUDENT
          ).map((account) => (
            <button
              key={account.id}
              type="button"
              onClick={() => handleDemoFill(account)}
              className="w-full max-w-[240px] rounded-[10px] border border-white/10 bg-white/[0.03] px-4 py-2 text-center transition-colors hover:border-[#818CF8]/50 hover:bg-white/[0.07]"
            >
              <span className="block text-[11px] font-semibold text-white">
                Demo Student
              </span>
              <span className="block truncate text-[10px] text-[#94A3B8]">
                {account.email}
              </span>
            </button>
          ))}
        </div>
      </div>

          <p className="mt-5 text-center text-xs text-[#94A3B8]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}