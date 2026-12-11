import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  Rocket,
  ShieldCheck,
  Star,
  Trophy,
  User,
  UserPlus,
} from 'lucide-react';
import AuthInput from '@/components/auth/AuthInput';
import AuthLayout from '@/components/auth/AuthLayout';
import RoleSelector from '@/components/auth/RoleSelector';
import useAuth from '@/hooks/useAuth';
import { getRoleHomePath } from '@/routes/ProtectedRoute';
import { USER_ROLES } from '@/utils/constants';

const REGISTER_FEATURES = [
  { label: 'Learn at your own pace', icon: Rocket },
  { label: 'Get certified', icon: ShieldCheck },
  { label: 'Build a better future', icon: Trophy },
];

export default function Register() {
  const { register: registerUser, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState(USER_ROLES.STUDENT);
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
    <AuthLayout
      badgeIcon={Star}
      badgeText="Join EduLearn Today"
      titleLine1="Create Your"
      titleHighlight="Account"
      description="Start your learning journey with EduLearn and unlock new skills."
      features={REGISTER_FEATURES}
      cardIcon={UserPlus}
      cardTitle="Create Account"
      cardSubtitle="Fill in the details to get started."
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <RoleSelector value={selectedRole} onChange={setSelectedRole} />

        <AuthInput
          label="Full Name"
          type="text"
          icon={User}
          autoComplete="name"
          placeholder="Full Name"
          error={errors.name?.message}
          registration={register('name', {
            required: 'Full name is required.',
            minLength: {
              value: 2,
              message: 'Name must be at least 2 characters.',
            },
          })}
        />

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
          autoComplete="new-password"
          placeholder="Password"
          error={errors.password?.message}
          registration={register('password', {
            required: 'Password is required.',
            minLength: {
              value: 8,
              message: 'Password must be at least 8 characters.',
            },
          })}
        />

        <AuthInput
          label="Confirm password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Confirm password"
          error={errors.confirmPassword?.message}
          registration={register('confirmPassword', {
            required: 'Please confirm your password.',
            validate: (val) => val === passwordValue || 'Passwords do not match.',
          })}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/25 transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Register Now</span>
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#94A3B8]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}