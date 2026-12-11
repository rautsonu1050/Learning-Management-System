import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  FolderPlus,
  Pencil,
  PlayCircle,
  Trash2,
} from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import LessonForm from '@/components/courses/LessonForm';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { courseService } from '@/services/courseService';

export default function ManageLessons() {
  const { courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [moduleError, setModuleError] = useState('');
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);

  const loadCourse = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await courseService.getCourseById(courseId);
      setCourse(result);
    } catch (err) {
      setError(err.message || 'Course not found.');
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const handleTogglePublish = async () => {
    if (!course) return;
    setIsTogglingStatus(true);
    try {
      const nextStatus = course.status === 'published' ? 'draft' : 'published';
      const updated = await courseService.updateCourse(courseId, { status: nextStatus });
      setCourse(updated);
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const handleAddModule = async (event) => {
    event.preventDefault();
    setModuleError('');
    const trimmed = newModuleTitle.trim();
    if (!trimmed) {
      setModuleError('Please enter a module title.');
      return;
    }

    setIsAddingModule(true);
    try {
      const updatedCourse = await courseService.addModule(courseId, trimmed);
      setCourse(updatedCourse);
      setNewModuleTitle('');
    } catch (err) {
      setModuleError(err.message || 'Could not add module.');
    } finally {
      setIsAddingModule(false);
    }
  };

  const handleSaveLesson = async (values) => {
    if (editingLesson) {
      const updatedCourse = await courseService.updateLesson(
        courseId,
        editingLesson.moduleId,
        editingLesson.lesson.id,
        values
      );
      setCourse(updatedCourse);
      setEditingLesson(null);
      return;
    }

    const updatedCourse = await courseService.addLesson(courseId, values.moduleId, values);
    setCourse(updatedCourse);
  };

  const handleDeleteLesson = async (moduleId, lessonId) => {
    const updatedCourse = await courseService.deleteLesson(courseId, moduleId, lessonId);
    setCourse(updatedCourse);
    if (editingLesson?.lesson?.id === lessonId) {
      setEditingLesson(null);
    }
  };

  const isPublished = course?.status === 'published';

  return (
    <DashboardLayout>
      <PageHeader
        title={course ? `Curriculum: ${course.title}` : 'Manage Lessons'}
        subtitle={
          course
            ? `Status: ${isPublished ? 'Published (visible to students)' : 'Draft (hidden from students)'}`
            : 'Organize modules, upload lesson videos, and attach learning resources.'
        }
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'My Courses', to: '/instructor/courses' },
          { label: course?.title || 'Course', to: `/instructor/courses/${courseId}` },
          { label: 'Lessons' },
        ]}
        actions={
          <>
            {course && (
              <Button
                variant={isPublished ? 'outline' : 'primary'}
                isLoading={isTogglingStatus}
                leftIcon={<CheckCircle2 size={15} />}
                onClick={handleTogglePublish}
              >
                {isPublished ? 'Published (Unpublish)' : 'Publish Course'}
              </Button>
            )}
            <Link to={`/instructor/courses/${courseId}`}>
              <Button variant="outline" leftIcon={<ArrowLeft size={15} />}>
                Back to Course
              </Button>
            </Link>
          </>
        }
      />

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading curriculum..." />
        </div>
      ) : error ? (
        <div role="alert" className="edu-card flex flex-col items-center gap-3 p-8 text-center">
          <AlertCircle size={24} className="text-danger" aria-hidden="true" />
          <p className="text-base font-semibold text-heading">{error}</p>
          <Link to="/instructor/courses">
            <Button variant="outline">Back to My Courses</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-5">
            <section className="edu-card space-y-3 p-5">
              <h2 className="text-base font-semibold text-heading">Add New Module</h2>
              <form onSubmit={handleAddModule} className="space-y-3">
                <div>
                  <label htmlFor="new-module-title" className="sr-only">
                    Module title
                  </label>
                  <input
                    id="new-module-title"
                    type="text"
                    value={newModuleTitle}
                    onChange={(e) => setNewModuleTitle(e.target.value)}
                    placeholder="e.g., Module 2: State Management"
                    className="h-[42px] w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  {moduleError && (
                    <p className="mt-1 text-xs font-medium text-danger">{moduleError}</p>
                  )}
                </div>
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  isLoading={isAddingModule}
                  leftIcon={<FolderPlus size={15} />}
                >
                  Add Module
                </Button>
              </form>
            </section>

            <section className="edu-card space-y-4 p-5">
              <h2 className="text-base font-semibold text-heading">
                {editingLesson ? 'Edit Lesson' : 'Add Lesson'}
              </h2>
              {course.modules && course.modules.length > 0 ? (
                <LessonForm
                  modules={course.modules}
                  initialValues={
                    editingLesson
                      ? { ...editingLesson.lesson, moduleId: editingLesson.moduleId }
                      : null
                  }
                  submitLabel={editingLesson ? 'Update Lesson' : 'Add Lesson'}
                  onCancel={editingLesson ? () => setEditingLesson(null) : null}
                  onSubmit={handleSaveLesson}
                />
              ) : (
                <p className="text-sm text-text-secondary">
                  Create a module above first before adding lessons.
                </p>
              )}
            </section>
          </div>

          <section className="edu-card space-y-4 p-6 xl:col-span-7">
            <div className="border-b border-border pb-3">
              <h2 className="text-base font-semibold text-heading">Course Modules</h2>
              <p className="text-sm text-text-secondary">
                {course.modules?.length || 0} modules configured
              </p>
            </div>

            {!course.modules || course.modules.length === 0 ? (
              <p className="text-sm text-text-secondary">
                No modules yet. Add your first module on the left.
              </p>
            ) : (
              <div className="space-y-4">
                {course.modules.map((mod) => (
                  <div
                    key={mod.id}
                    className="overflow-hidden rounded-[12px] border border-border"
                  >
                    <div className="flex items-center justify-between bg-background px-4 py-3">
                      <h3 className="text-sm font-semibold text-heading">{mod.title}</h3>
                      <span className="text-xs text-text-secondary">
                        {mod.lessons?.length || 0} lessons
                      </span>
                    </div>

                    {mod.lessons && mod.lessons.length > 0 ? (
                      <ul className="divide-y divide-border bg-surface">
                        {mod.lessons.map((lesson) => (
                          <li
                            key={lesson.id}
                            className="flex items-center justify-between gap-3 px-4 py-3"
                          >
                            <div className="flex min-w-0 items-start gap-2.5">
                              <PlayCircle
                                size={16}
                                className="mt-0.5 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-heading">
                                  {lesson.title}
                                </p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                                  <span className="tabular-nums">{lesson.duration}</span>
                                  {lesson.resourceName && (
                                    <span className="inline-flex items-center gap-1 rounded bg-background px-1.5 py-0.5">
                                      <FileText size={11} aria-hidden="true" />
                                      <span>{lesson.resourceName}</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingLesson({ moduleId: mod.id, lesson })
                                }
                                aria-label={`Edit lesson ${lesson.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-[#EEF2FF] hover:text-primary"
                              >
                                <Pencil size={15} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLesson(mod.id, lesson.id)}
                                aria-label={`Delete lesson ${lesson.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-[#FEE2E2] hover:text-danger"
                              >
                                <Trash2 size={15} aria-hidden="true" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-4 py-3 text-xs text-text-muted">
                        No lessons in this module yet.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}