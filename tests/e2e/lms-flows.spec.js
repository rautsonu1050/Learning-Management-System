import { expect, test } from '@playwright/test';

test.describe('EduLearn End-to-End Workflows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => localStorage.clear());
  });

  test('authentication: validates empty login and signs in as Instructor', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Email address is required.')).toBeVisible();

    await page.getByRole('button', { name: /Demo Instructor/i }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/instructor\/dashboard/);
    await expect(
      page.getByRole('heading', { name: /Welcome back, Dr\. Sarah Jenkins/i })
    ).toBeVisible();
  });

  test('instructor dashboard & course management workflow', async ({ page }) => {
    await page.getByRole('button', { name: /Demo Instructor/i }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/instructor\/dashboard/);

    await expect(page.getByText('Total Courses')).toBeVisible();
    await expect(page.getByText('Recent Enrollments')).toBeVisible();

    // Responsive mobile menu test when running in 375px project
    const mobileMenuBtn = page.getByRole('button', { name: 'Open navigation menu' });
    if (await mobileMenuBtn.isVisible()) {
      await mobileMenuBtn.click();
    }

    await page.getByRole('link', { name: 'Create Course' }).first().click();
    await expect(page).toHaveURL(/\/instructor\/courses\/create/);

    await page.getByLabel('Course Title').fill('E2E Automated Testing with Playwright');
    await page
      .getByLabel('Course Description')
      .fill('Master browser automation, cross-viewport checks, and CI pipelines.');
    await page.getByRole('button', { name: 'Create & Add Lessons' }).click();

    await expect(page).toHaveURL(/\/instructor\/courses\/course-.*\/lessons/);
    await expect(
      page.getByRole('heading', { name: /Curriculum: E2E Automated Testing/i })
    ).toBeVisible();

    await page.getByLabel('Lesson Title').fill('Writing Your First E2E Spec');
    await page.getByRole('button', { name: 'Add Lesson' }).click();
    await expect(page.getByText('Writing Your First E2E Spec')).toBeVisible();
  });

  test('student enrollment, lesson completion, and quiz workflow', async ({ page }) => {
    await page.getByRole('button', { name: /Demo Student/i }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/student\/dashboard/);

    await page.goto('/student/courses');
    await expect(page.getByRole('heading', { name: 'Browse Courses' })).toBeVisible();

    const enrollButton = page.getByRole('button', { name: 'Enroll Now' }).first();
    if (await enrollButton.isVisible()) {
      await enrollButton.click();
      await expect(page.getByText(/You can now start watching lessons/i)).toBeVisible();
    }

    await page.goto('/student/courses/course-tailwind-ui/learn');
    await expect(
      page.getByRole('heading', { name: /Design Systems with Tailwind CSS v4/i })
    ).toBeVisible();

    await page.getByRole('link', { name: 'Take Course Quiz' }).click();
    await expect(page).toHaveURL(/\/student\/courses\/course-tailwind-ui\/quiz/);

    await page.getByLabel('aria-hidden="true"').check();
    await page.getByLabel('4.5:1').check();
    await page.getByRole('button', { name: 'Submit Quiz' }).click();

    await expect(page).toHaveURL(/\/student\/quiz-results\//);
    await expect(page.getByText('100%')).toBeVisible();
    await expect(page.getByText('Passed')).toBeVisible();
  });
});