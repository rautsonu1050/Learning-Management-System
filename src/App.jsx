import { useState } from 'react';
import { ArrowRight, Plus, Sparkles, Trash2 } from 'lucide-react';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import SearchBar from '@/components/common/SearchBar';
import { COLORS } from '@/utils/constants';

const SAMPLE_COURSES = [
  'React 19 Fundamentals',
  'Tailwind CSS Design Systems',
  'Node.js & Express APIs',
  'MongoDB Data Modeling',
  'UI/UX Accessibility Patterns',
  'TypeScript for React Developers',
  'State Management with Context',
  'Testing with Vitest & RTL',
  'Playwright End-to-End Testing',
  'REST API Security & JWT',
  'Responsive Dashboard Layouts',
  'Performance Optimization in Vite',
];

const DEMO_PAGE_SIZE = 4;

export default function App() {
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isFullScreenLoading, setIsFullScreenLoading] = useState(false);
  const [lastAction, setLastAction] = useState('Click any button below to test interactions.');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCourses = SAMPLE_COURSES.filter((item) =>
    item.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / DEMO_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCourses = filteredCourses.slice(
    (safePage - 1) * DEMO_PAGE_SIZE,
    safePage * DEMO_PAGE_SIZE
  );

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleLoadingTest = () => {
    setIsLoadingDemo(true);
    setLastAction('Testing loading state...');
    setTimeout(() => {
      setIsLoadingDemo(false);
      setLastAction('Loading state test completed.');
    }, 1200);
  };

  const handleFullScreenSpinnerTest = () => {
    setIsFullScreenLoading(true);
    setTimeout(() => {
      setIsFullScreenLoading(false);
    }, 1200);
  };

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      {isFullScreenLoading && (
        <LoadingSpinner fullScreen size="lg" showLabel label="Loading EduLearn workspace..." />
      )}

      <div className="mx-auto max-w-4xl space-y-6">
        <header className="edu-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="EduLearn logo" width={40} height={40} />
            <div>
              <h1 className="text-xl font-bold text-heading">EduLearn UI Component Lab</h1>
              <p className="text-sm text-text-secondary">
                Stage 2 Complete — Global CSS, Tokens &amp; Reusable Common Components
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-text-secondary">
            <Sparkles size={14} color={COLORS.secondary} aria-hidden="true" />
            <span>Stage 2 Verified</span>
          </span>
        </header>

        {/* 1. Button Component Showcase */}
        <section className="edu-card space-y-5 p-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-semibold text-heading">1. Button Component</h2>
            <p className="text-sm text-text-secondary">{lastAction}</p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                Variants
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  leftIcon={<Plus size={16} />}
                  onClick={() => setLastAction('Clicked Primary button')}
                >
                  Create Course
                </Button>
                <Button
                  variant="secondary"
                  rightIcon={<ArrowRight size={16} />}
                  onClick={() => setLastAction('Clicked Secondary button')}
                >
                  Upgrade Plan
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setLastAction('Clicked Outline button')}
                >
                  Cancel
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setLastAction('Clicked Ghost button')}
                >
                  View Details
                </Button>
                <Button
                  variant="danger"
                  leftIcon={<Trash2 size={16} />}
                  onClick={() => setLastAction('Clicked Danger button')}
                >
                  Delete
                </Button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                Sizes &amp; States
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" onClick={() => setLastAction('Clicked Small button')}>
                  Small
                </Button>
                <Button size="md" onClick={() => setLastAction('Clicked Medium button')}>
                  Medium
                </Button>
                <Button size="lg" onClick={() => setLastAction('Clicked Large button')}>
                  Large
                </Button>
                <Button isLoading={isLoadingDemo} onClick={handleLoadingTest}>
                  {isLoadingDemo ? 'Saving...' : 'Test Loading'}
                </Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Modal Component Showcase */}
        <section className="edu-card space-y-4 p-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-semibold text-heading">2. Modal Component</h2>
            <p className="text-sm text-text-secondary">
              Supports Escape key, backdrop close, scroll lock, and focus restoration.
            </p>
          </div>

          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            Open Sample Modal
          </Button>

          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Publish Course"
            description="Students will be able to browse and enroll once published."
            footer={
              <>
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setIsModalOpen(false);
                    setLastAction('Confirmed action inside Modal.');
                  }}
                >
                  Confirm Publish
                </Button>
              </>
            }
          >
            <p className="leading-relaxed">
              This is a reusable accessible modal dialog. Press{' '}
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 text-xs">
                Esc
              </kbd>{' '}
              or click outside to close, and notice focus returns automatically to the trigger
              button.
            </p>
          </Modal>
        </section>

        {/* 3 & 4. SearchBar + Pagination Showcase */}
        <section className="edu-card space-y-4 p-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-semibold text-heading">
              3 &amp; 4. SearchBar + Pagination Components
            </h2>
            <p className="text-sm text-text-secondary">
              Filter courses and navigate across pages (4 items per page).
            </p>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search courses by title..."
            ariaLabel="Search sample courses"
            className="max-w-md"
          />

          <ul className="space-y-2 text-sm">
            {paginatedCourses.length > 0 ? (
              paginatedCourses.map((course) => (
                <li
                  key={course}
                  className="rounded-[10px] border border-border bg-background px-3.5 py-2 text-text-primary"
                >
                  {course}
                </li>
              ))
            ) : (
              <li className="rounded-[10px] border border-dashed border-border px-3.5 py-3 text-text-secondary">
                No courses matched &ldquo;{searchQuery}&rdquo;.
              </li>
            )}
          </ul>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredCourses.length}
            pageSize={DEMO_PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </section>

        {/* 5. LoadingSpinner Component Showcase */}
        <section className="edu-card space-y-4 p-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-semibold text-heading">5. LoadingSpinner Component</h2>
            <p className="text-sm text-text-secondary">
              Inline sizes and full-screen overlay mode with screen-reader support.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-8">
            <LoadingSpinner size="sm" showLabel label="Small" />
            <LoadingSpinner size="md" showLabel label="Medium" />
            <LoadingSpinner size="lg" showLabel label="Large" />
            <Button variant="outline" onClick={handleFullScreenSpinnerTest}>
              Preview Full-Screen Loader (1.2s)
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}