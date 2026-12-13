import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import AppRoutes from '@/routes/AppRoutes';
import { DEMO_ACCOUNTS } from '@/services/authService';
import { STORAGE_KEYS } from '@/utils/constants';

function renderApp(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

function seedLoggedInUser(role = 'instructor') {
  const account =
    DEMO_ACCOUNTS.find((acc) => acc.role === role) || {
      id: 'inst-1',
      name: 'Dr. Sarah Jenkins',
      email: 'instructor@edulearn.com',
      role: 'instructor',
      title: 'Senior Full-Stack Instructor',
    };
  const { password: _removed, ...safeUser } = account;
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, `demo-token-${safeUser.id}`);
  localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(safeUser));
  return safeUser;
}

describe('EduLearn LMS Integration Workflows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects unauthenticated users to login and completes student demo login flow', async () => {
    const user = userEvent.setup();
    renderApp(['/instructor/dashboard']);

    expect(await screen.findByText('Login to Your Account')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Demo Instructor/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Demo Student/i }));
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(
      await screen.findByText(/Welcome back, Alex Rivera/i)
    ).toBeInTheDocument();
  });

  it('enforces role-based protection and supports dashboard navigation', async () => {
    const user = userEvent.setup();
    seedLoggedInUser('student');

    renderApp(['/instructor/dashboard']);
    expect(await screen.findByText(/Welcome back, Alex Rivera/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: 'Browse Courses' })[0]);
    expect(
      await screen.findByRole('heading', { name: 'Browse Courses' })
    ).toBeInTheDocument();
  });

  it('allows an instructor to create a new course', async () => {
    const user = userEvent.setup();
    seedLoggedInUser('instructor');

    renderApp(['/instructor/courses/create']);
    expect(
      await screen.findByRole('heading', { name: 'Create New Course' })
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText('Course Title'),
      'GraphQL & Apollo Client Masterclass'
    );
    await user.type(
      screen.getByLabelText('Course Description'),
      'Build strongly typed GraphQL APIs and React client caches from scratch.'
    );

    await user.click(screen.getByRole('button', { name: 'Create & Add Lessons' }));

    expect(
      await screen.findByRole('heading', {
        name: /Curriculum: GraphQL & Apollo Client Masterclass/i,
      })
    ).toBeInTheDocument();
  });

  it('allows a student to enroll in an available course', async () => {
    const user = userEvent.setup();
    seedLoggedInUser('student');

    renderApp(['/student/courses']);
    expect(
      await screen.findByRole('heading', { name: 'Browse Courses' })
    ).toBeInTheDocument();

    const enrollButtons = await screen.findAllByRole('button', { name: 'Enroll Now' });
    await user.click(enrollButtons[0]);

    expect(
      await screen.findByText(/You can now start watching lessons/i)
    ).toBeInTheDocument();
  });

  it('allows a student to submit a quiz and view scored results', async () => {
    const user = userEvent.setup();
    seedLoggedInUser('student');

    renderApp(['/student/courses/course-tailwind-ui/quiz']);
    expect(
      await screen.findByRole('heading', {
        name: 'Design Systems & Accessibility Quiz',
      })
    ).toBeInTheDocument();

    await user.click(screen.getByLabelText('aria-hidden="true"'));
    await user.click(screen.getByLabelText('4.5:1'));
    await user.click(screen.getByRole('button', { name: 'Submit Quiz' }));

    expect(await screen.findByText('100%')).toBeInTheDocument();
    expect(await screen.findByText('Passed')).toBeInTheDocument();
  });
});