import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookOpen } from 'lucide-react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import CourseCard from '@/components/courses/CourseCard';
import CourseForm from '@/components/courses/CourseForm';
import StatsCard from '@/components/dashboard/StatsCard';
import InstructorSidebar from '@/components/layout/InstructorSidebar';
import { AuthProvider } from '@/context/AuthContext';
import { INITIAL_COURSES } from '@/data/courses';

describe('Common UI components (Button & Modal)', () => {
  it('handles click, disabled, and loading states on Button', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    const { rerender } = render(<Button onClick={handleClick}>Save</Button>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(handleClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button isLoading onClick={handleClick}>
        Saving...
      </Button>
    );
    const loadingBtn = screen.getByRole('button', { name: 'Saving...' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
  });

  it('opens Modal and closes on Escape key or close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal isOpen title="Confirm Action" onClose={onClose}>
        <p>Modal content body</p>
      </Modal>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Modal content body')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Close modal' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('Dashboard & Navigation components', () => {
  it('renders StatsCard metric, trend, and subtitle', () => {
    render(
      <StatsCard
        title="Total Courses"
        value="12"
        trend="+2 this month"
        subtitle="10 published"
        icon={BookOpen}
      />
    );

    expect(screen.getByText('Total Courses')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('+2 this month')).toBeInTheDocument();
    expect(screen.getByText('10 published')).toBeInTheDocument();
  });

  it('renders InstructorSidebar links and supports Escape close', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <MemoryRouter initialEntries={['/instructor/dashboard']}>
        <AuthProvider>
          <InstructorSidebar isOpen onClose={onClose} />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My Courses' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Students' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Course components (CourseCard & CourseForm)', () => {
  it('renders CourseCard in student mode and triggers onEnroll', async () => {
    const user = userEvent.setup();
    const onEnroll = vi.fn();

    render(
      <MemoryRouter>
        <CourseCard
          course={INITIAL_COURSES[0]}
          mode="student"
          isEnrolled={false}
          onEnroll={onEnroll}
        />
      </MemoryRouter>
    );

    expect(screen.getByText(INITIAL_COURSES[0].title)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Enroll Now' }));
    expect(onEnroll).toHaveBeenCalledWith(INITIAL_COURSES[0]);
  });

  it('validates required inputs and submits CourseForm', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<CourseForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Save Course' }));
    expect(await screen.findByText('Course title is required.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Course Title'), 'TypeScript Architecture');
    await user.type(
      screen.getByLabelText('Course Description'),
      'A complete practical guide to building type-safe React applications.'
    );

    await user.click(screen.getByRole('button', { name: 'Save Course' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});