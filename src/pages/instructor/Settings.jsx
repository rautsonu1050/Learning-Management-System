import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react';
import Button from '@/components/common/Button';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import useAuth from '@/hooks/useAuth';

const PREFS_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}instructor_prefs`;

function readPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw
      ? JSON.parse(raw)
      : { enrollments: true, reviews: true, assignments: true };
  } catch {
    return { enrollments: true, reviews: true, assignments: true };
  }
}

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [prefs, setPrefs] = useState(readPrefs);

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

  const handleTogglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const onSubmit = async (values) => {
    setStatusMessage('');
    setErrorMessage('');
    try {
      await updateProfile({
        name: values.name.trim(),
        title: values.title.trim(),
        bio: values.bio.trim(),
      });
      setStatusMessage('Instructor settings updated successfully.');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save settings.');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Instructor Settings"
        subtitle="Update your public instructor profile and workspace notifications."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Settings' },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Form */}
        <section className="edu-card p-6 lg:col-span-2">
          <h2 className="mb-4 text-base font-semibold text-heading">Instructor Profile</h2>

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
                htmlFor="inst-name"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Display Name
              </label>
              <input
                id="inst-name"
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
                  required: 'Display name is required.',
                  minLength: { value: 2, message: 'Name must be at least 2 characters.' },
                })}
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-danger">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="inst-email"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Email Address
              </label>
              <input
                id="inst-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="h-[42px] w-full cursor-not-allowed rounded-[10px] border border-border bg-background px-3.5 text-sm text-text-secondary"
              />
            </div>

            <div>
              <label
                htmlFor="inst-title"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Professional Headline
              </label>
              <input
                id="inst-title"
                type="text"
                placeholder="e.g., Senior Full-Stack Instructor"
                className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                {...register('title')}
              />
            </div>

            <div>
              <label
                htmlFor="inst-bio"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Instructor Bio
              </label>
              <textarea
                id="inst-bio"
                rows={4}
                className="w-full rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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
                {isSubmitting ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </form>
        </section>

        {/* Notification Preferences */}
        <section className="edu-card h-fit space-y-4 p-6">
          <div>
            <h2 className="text-base font-semibold text-heading">Notifications</h2>
            <p className="text-xs text-text-secondary">
              Choose which course events trigger alerts
            </p>
          </div>

          <div className="space-y-3 text-sm">
            {[
              { key: 'enrollments', label: 'New student enrollments' },
              { key: 'reviews', label: 'New course ratings & reviews' },
              { key: 'assignments', label: 'Assignment submissions ready to grade' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-background/60 p-3"
              >
                <span className="text-xs font-medium text-heading">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[item.key])}
                  onChange={() => handleTogglePref(item.key)}
                  className="h-4 w-4 accent-primary"
                />
              </label>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}