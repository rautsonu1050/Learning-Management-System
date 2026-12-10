import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Image as ImageIcon, Upload } from 'lucide-react';
import Button from '@/components/common/Button';
import { COURSE_CATEGORIES, COURSE_LEVELS } from '@/utils/constants';

export default function CourseForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Course',
}) {
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: initialValues?.title || '',
      category: initialValues?.category || COURSE_CATEGORIES[0],
      level: initialValues?.level || COURSE_LEVELS[0],
      price: initialValues?.price ?? 49,
      duration: initialValues?.duration || '8h 30m',
      status: initialValues?.status || 'draft',
      thumbnail: initialValues?.thumbnail || '',
      description: initialValues?.description || '',
    },
  });

  useEffect(() => {
    if (initialValues) {
      reset({
        title: initialValues.title || '',
        category: initialValues.category || COURSE_CATEGORIES[0],
        level: initialValues.level || COURSE_LEVELS[0],
        price: initialValues.price ?? 49,
        duration: initialValues.duration || '8h 30m',
        status: initialValues.status || 'draft',
        thumbnail: initialValues.thumbnail || '',
        description: initialValues.description || '',
      });
    }
  }, [initialValues, reset]);

  const thumbnailValue = watch('thumbnail');

  const handleThumbnailUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValue('thumbnail', reader.result, { shouldDirty: true });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Core Course Metadata */}
        <div className="space-y-4 lg:col-span-2">
          <div>
            <label
              htmlFor="course-title"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Course Title
            </label>
            <input
              id="course-title"
              type="text"
              placeholder="e.g., Full-Stack React 19 & Node.js Mastery"
              aria-invalid={errors.title ? 'true' : 'false'}
              aria-describedby={errors.title ? 'course-title-error' : undefined}
              className={[
                'h-[42px] w-full rounded-[10px] border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted',
                'focus:outline-none focus:ring-2',
                errors.title
                  ? 'border-danger focus:border-danger focus:ring-danger/20'
                  : 'border-border focus:border-primary focus:ring-primary/20',
              ].join(' ')}
              {...register('title', {
                required: 'Course title is required.',
                minLength: {
                  value: 5,
                  message: 'Course title must be at least 5 characters.',
                },
              })}
            />
            {errors.title && (
              <p id="course-title-error" className="mt-1.5 text-xs font-medium text-danger">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="course-category"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Category
              </label>
              <select
                id="course-category"
                className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                {...register('category', { required: true })}
              >
                {COURSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="course-level"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Difficulty Level
              </label>
              <select
                id="course-level"
                className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                {...register('level', { required: true })}
              >
                {COURSE_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="course-price"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Price (USD)
              </label>
              <input
                id="course-price"
                type="number"
                min="0"
                step="1"
                aria-invalid={errors.price ? 'true' : 'false'}
                className={[
                  'h-[42px] w-full rounded-[10px] border bg-surface px-3.5 text-sm text-text-primary',
                  'focus:outline-none focus:ring-2',
                  errors.price
                    ? 'border-danger focus:border-danger focus:ring-danger/20'
                    : 'border-border focus:border-primary focus:ring-primary/20',
                ].join(' ')}
                {...register('price', {
                  required: 'Price is required (enter 0 for free).',
                  min: { value: 0, message: 'Price cannot be negative.' },
                })}
              />
              {errors.price && (
                <p className="mt-1 text-xs font-medium text-danger">{errors.price.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="course-duration"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Total Duration
              </label>
              <input
                id="course-duration"
                type="text"
                placeholder="e.g., 10h 30m"
                className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                {...register('duration', { required: 'Duration is required.' })}
              />
              {errors.duration && (
                <p className="mt-1 text-xs font-medium text-danger">
                  {errors.duration.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="course-status"
                className="mb-1.5 block text-sm font-medium text-heading"
              >
                Publish Status
              </label>
              <select
                id="course-status"
                className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                {...register('status')}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="course-description"
              className="mb-1.5 block text-sm font-medium text-heading"
            >
              Course Description
            </label>
            <textarea
              id="course-description"
              rows={5}
              placeholder="Describe what students will build, prerequisites, and key learning outcomes..."
              aria-invalid={errors.description ? 'true' : 'false'}
              aria-describedby={errors.description ? 'course-desc-error' : undefined}
              className={[
                'w-full rounded-[10px] border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted',
                'focus:outline-none focus:ring-2',
                errors.description
                  ? 'border-danger focus:border-danger focus:ring-danger/20'
                  : 'border-border focus:border-primary focus:ring-primary/20',
              ].join(' ')}
              {...register('description', {
                required: 'Course description is required.',
                minLength: {
                  value: 20,
                  message: 'Description must be at least 20 characters.',
                },
              })}
            />
            {errors.description && (
              <p id="course-desc-error" className="mt-1.5 text-xs font-medium text-danger">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Thumbnail Upload / Preview */}
        <div className="space-y-3">
          <label
            htmlFor="course-thumbnail"
            className="block text-sm font-medium text-heading"
          >
            Course Thumbnail
          </label>

          <div className="overflow-hidden rounded-[12px] border border-border bg-background">
            {thumbnailValue ? (
              <img
                src={thumbnailValue}
                alt="Course thumbnail preview"
                className="aspect-video w-full object-cover"
              />
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center gap-2 px-4 text-center text-text-muted">
                <ImageIcon size={28} aria-hidden="true" />
                <span className="text-xs">
                  Auto-generated SVG cover will be used if left blank
                </span>
              </div>
            )}
          </div>

          <input
            id="course-thumbnail"
            type="url"
            placeholder="Paste image URL (optional)"
            className="h-[40px] w-full rounded-[10px] border border-border bg-surface px-3 text-xs text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            {...register('thumbnail')}
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleThumbnailUpload}
            className="sr-only"
            aria-label="Upload course thumbnail image"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            fullWidth
            leftIcon={<Upload size={14} />}
            onClick={() => fileInputRef.current?.click()}
          >
            Upload Thumbnail Image
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {isSubmitting ? 'Saving Course...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}