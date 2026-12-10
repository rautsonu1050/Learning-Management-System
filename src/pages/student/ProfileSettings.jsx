import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react';
import Button from '@/components/common/Button';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentNavbar from '@/components/layout/StudentNavbar';
import StudentSidebar from '@/components/layout/StudentSidebar';
import useAuth from '@/hooks/useAuth';

export default function ProfileSettings() {
  const { user, updateProfile } = useAuth();
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      title: user?.title || '',
      bio: user?.bio || '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        title: user.title || '',
        bio: user.bio || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (values) => {
    setStatusMessage('');
    setErrorMessage('');
    try {
      await updateProfile({
        name: values.name.trim(),
        title: values.title.trim(),
        bio: values.bio.trim(),
      });
      setStatusMessage('Your profile settings have been saved.');
    } catch (err) {
      setErrorMessage(err.message || 'Unable to update profile.');
    }
  };

  return (
    <DashboardLayout
      SidebarComponent={StudentSidebar}
      NavbarComponent={StudentNavbar}
    >
      <PageHeader
        title="Profile Settings"
        subtitle="Manage your student display name, headline, and learning bio."
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: 'Profile Settings' },
        ]}
      />

      <section className="edu-card max-w-2xl p-6">
        {statusMessage && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-[10px] border border-[#BBF7D0] bg-[#DCFCE7] p-3.5 text-sm text-[#15803D]"
          >
            <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B91C1C]"
          >
            <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="student-name"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Full Name
            </label>
            <input
              id="student-name"
              type="text"
              aria-invalid={errors.name ? 'true' : 'false'}
              className={[
                'h-[42px] w-full rounded-[10px] border bg-surface px-3.5 text-sm text-text-primary',
                'focus:outline-none focus:ring-2',
                errors.name
                  ? 'border-danger focus:border-danger focus:ring-danger/20'
                  : 'border-border focus:border-primary focus:ring-primary/20',
              ].join(' ')}
              {...register('name', {
                required: 'Full name is required.',
                minLength: { value: 2, message: 'Name must be at least 2 characters.' },
              })}
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-danger">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="student-email"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Email Address
            </label>
            <input
              id="student-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="h-[42px] w-full cursor-not-allowed rounded-[10px] border border-border bg-background px-3.5 text-sm text-text-secondary"
            />
          </div>

          <div>
            <label
              htmlFor="student-title"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Headline / Role Title
            </label>
            <input
              id="student-title"
              type="text"
              placeholder="e.g., Frontend Engineering Student"
              className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              {...register('title')}
            />
          </div>

          <div>
            <label
              htmlFor="student-bio"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Bio &amp; Learning Goals
            </label>
            <textarea
              id="student-bio"
              rows={4}
              placeholder="Share what skills you are currently building..."
              className="w-full rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              {...register('bio')}
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              leftIcon={<Save size={16} />}
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </section>
    </DashboardLayout>
  );
}