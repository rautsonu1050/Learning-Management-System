import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Button from '@/components/common/Button';
import VideoUploader from '@/components/courses/VideoUploader';

export default function LessonForm({
  modules = [],
  defaultModuleId = '',
  initialValues = null,
  onSubmit,
  onCancel = null,
  submitLabel = 'Add Lesson',
}) {
  const initialModuleId =
    initialValues?.moduleId || defaultModuleId || modules[0]?.id || '';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      moduleId: initialModuleId,
      title: initialValues?.title || '',
      duration: initialValues?.duration || '12:00',
      videoUrl: initialValues?.videoUrl || '',
      resourceName: initialValues?.resourceName || '',
      summary: initialValues?.summary || '',
    },
  });

  useEffect(() => {
    reset({
      moduleId: initialValues?.moduleId || defaultModuleId || modules[0]?.id || '',
      title: initialValues?.title || '',
      duration: initialValues?.duration || '12:00',
      videoUrl: initialValues?.videoUrl || '',
      resourceName: initialValues?.resourceName || '',
      summary: initialValues?.summary || '',
    });
  }, [initialValues, defaultModuleId, modules, reset]);

  const videoUrlValue = watch('videoUrl');

  const handleFormSubmit = async (values) => {
    await onSubmit?.(values);
    if (!initialValues) {
      reset({
        moduleId: values.moduleId,
        title: '',
        duration: '12:00',
        videoUrl: '',
        resourceName: '',
        summary: '',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Module Selector */}
        <div>
          <label
            htmlFor="lesson-module"
            className="mb-1.5 block text-sm font-medium text-heading"
          >
            Target Module
          </label>
          <select
            id="lesson-module"
            disabled={Boolean(initialValues)}
            aria-invalid={errors.moduleId ? 'true' : 'false'}
            className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
            {...register('moduleId', { required: 'Please select a module.' })}
          >
            {modules.map((mod) => (
              <option key={mod.id} value={mod.id}>
                {mod.title}
              </option>
            ))}
          </select>
          {errors.moduleId && (
            <p className="mt-1 text-xs font-medium text-danger">{errors.moduleId.message}</p>
          )}
        </div>

        {/* Duration */}
        <div>
          <label
            htmlFor="lesson-duration"
            className="mb-1.5 block text-sm font-medium text-heading"
          >
            Duration (mm:ss)
          </label>
          <input
            id="lesson-duration"
            type="text"
            placeholder="15:30"
            aria-invalid={errors.duration ? 'true' : 'false'}
            className={[
              'h-[42px] w-full rounded-[10px] border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted',
              'focus:outline-none focus:ring-2',
              errors.duration
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-border focus:border-primary focus:ring-primary/20',
            ].join(' ')}
            {...register('duration', {
              required: 'Duration is required.',
              pattern: {
                value: /^\d{1,3}:\d{2}$/,
                message: 'Use mm:ss format (e.g. 14:20).',
              },
            })}
          />
          {errors.duration && (
            <p className="mt-1 text-xs font-medium text-danger">{errors.duration.message}</p>
          )}
        </div>
      </div>

      {/* Lesson Title */}
      <div>
        <label
          htmlFor="lesson-title"
          className="mb-1.5 block text-sm font-medium text-heading"
        >
          Lesson Title
        </label>
        <input
          id="lesson-title"
          type="text"
          placeholder="e.g., Understanding React Context & Memoization"
          aria-invalid={errors.title ? 'true' : 'false'}
          className={[
            'h-[42px] w-full rounded-[10px] border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted',
            'focus:outline-none focus:ring-2',
            errors.title
              ? 'border-danger focus:border-danger focus:ring-danger/20'
              : 'border-border focus:border-primary focus:ring-primary/20',
          ].join(' ')}
          {...register('title', {
            required: 'Lesson title is required.',
            minLength: {
              value: 3,
              message: 'Title must be at least 3 characters.',
            },
          })}
        />
        {errors.title && (
          <p className="mt-1 text-xs font-medium text-danger">{errors.title.message}</p>
        )}
      </div>

      {/* Video Uploader */}
      <VideoUploader
        value={videoUrlValue}
        onChange={(url) => setValue('videoUrl', url, { shouldValidate: true })}
        error={errors.videoUrl?.message}
      />

      {/* Learning Resource */}
      <div>
        <label
          htmlFor="lesson-resource"
          className="mb-1.5 block text-sm font-medium text-heading"
        >
          Attached Resource Filename (optional)
        </label>
        <input
          id="lesson-resource"
          type="text"
          placeholder="e.g., Module-1-Slides.pdf"
          className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          {...register('resourceName')}
        />
      </div>

      {/* Summary */}
      <div>
        <label
          htmlFor="lesson-summary"
          className="mb-1.5 block text-sm font-medium text-heading"
        >
          Lesson Summary
        </label>
        <textarea
          id="lesson-summary"
          rows={3}
          placeholder="Summarize key concepts students will learn in this lesson..."
          className="w-full rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          {...register('summary')}
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}