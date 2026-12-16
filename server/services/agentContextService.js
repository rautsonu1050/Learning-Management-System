import Assignment from '../models/Assignment.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Quiz, { QuizAttempt } from '../models/Quiz.js';

function scoreCourseRelevance(course, queryTokens) {
  if (!queryTokens.length) return 0;
  const haystack = [
    course.title,
    course.category,
    course.description,
    ...(course.modules || []).flatMap((m) => [
      m.title,
      ...(m.lessons || []).map((l) => `${l.title} ${l.summary || ''}`),
    ]),
  ]
    .join(' ')
    .toLowerCase();

  return queryTokens.reduce((score, token) => (haystack.includes(token) ? score + 1 : score), 0);
}

export async function buildWebsiteContext(user = null, message = '') {
  const [courses, quizzes] = await Promise.all([
    Course.find({ status: 'published' })
      .select(
        'title category level price duration rating enrolledCount instructorName description modules.title modules.lessons.title modules.lessons.summary'
      )
      .sort({ enrolledCount: -1 })
      .limit(50)
      .lean(),
    Quiz.find({}).select('title passingScore timeLimitMinutes questions').limit(20).lean(),
  ]);

  const queryTokens = String(message)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 2);

  const courseLines = courses.map((course) => {
    const moduleNames = (course.modules || []).map((m) => m.title).slice(0, 6).join(', ');
    return `- ${course.title} | Category: ${course.category} | Level: ${course.level} | Price: $${course.price} | Duration: ${course.duration} | Instructor: ${course.instructorName}${moduleNames ? ` | Modules: ${moduleNames}` : ''}`;
  });

  const matchedCourses = courses
    .map((course) => ({ course, score: scoreCourseRelevance(course, queryTokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.course);

  const matchedDetails = matchedCourses.map((course) => {
    const lessonLines = (course.modules || [])
      .flatMap((mod) =>
        (mod.lessons || []).map(
          (lesson) =>
            `  * [${mod.title}] ${lesson.title}${lesson.summary ? `: ${lesson.summary}` : ''}`
        )
      )
      .slice(0, 12);

    return [
      `COURSE DETAILS — ${course.title}:`,
      `Summary: ${course.description}`,
      ...(lessonLines.length ? lessonLines : ['  * Lessons available inside course player.']),
    ].join('\n');
  });

  const quizLines = quizzes.map(
    (q) =>
      `- ${q.title} | Passing Score: ${q.passingScore}% | Time Limit: ${q.timeLimitMinutes} mins | Questions: ${(q.questions || []).length}`
  );

  const sections = [
    'PLATFORM WORKFLOWS & TROUBLESHOOTING:',
    '- How to enroll: Sign up or log in as a Student, open Browse Courses (/student/courses) or click a course on the Landing Page, open Course Details, and click Enroll.',
    '- How to learn & track progress: Open My Learning (/student/my-learning), select a course to open the Video Lesson player, and mark lessons complete to update progress toward 100%.',
    '- Quizzes: Each quiz has an instructor-set passing score (default 70%) and time limit (default 15 mins). If a student does not pass, they can review explanations in Quiz Results and retake the quiz.',
    '- Assignments: Students view and submit assignments under Student Assignments; instructors review, score (0-100), and leave feedback.',
    '- Certificates: Completed courses unlock certificates in Student Certificates (/student/certificates). Anyone can verify a certificate ID or QR code at /verify-certificate.',
    '',
    `PUBLISHED COURSES (${courseLines.length}):`,
    ...(courseLines.length ? courseLines : ['- No published courses currently listed.']),
    '',
    ...(matchedDetails.length ? ['MATCHED COURSE LESSONS:', ...matchedDetails, ''] : []),
    `QUIZZES (${quizLines.length}):`,
    ...(quizLines.length ? quizLines : ['- No quizzes currently listed.']),
  ];

  if (user) {
    sections.push('', `CURRENT USER: ${user.name} (Role: ${user.role})`);

    if (user.role === 'student') {
      const [enrollments, attempts, assignments] = await Promise.all([
        Enrollment.find({ studentId: user._id })
          .select('courseTitle progress status')
          .limit(15)
          .lean(),
        QuizAttempt.find({ studentId: user._id })
          .select('quizTitle percentage passed')
          .sort({ submittedAt: -1 })
          .limit(10)
          .lean(),
        Assignment.find({ studentId: user._id })
          .select('title courseTitle status score')
          .sort({ submittedAt: -1 })
          .limit(10)
          .lean(),
      ]);

      sections.push(
        'USER ENROLLMENTS:',
        ...(enrollments.length
          ? enrollments.map((e) => `- ${e.courseTitle}: ${e.progress}% (${e.status})`)
          : ['- Not enrolled in any courses yet.']),
        'USER RECENT QUIZ ATTEMPTS:',
        ...(attempts.length
          ? attempts.map((a) => `- ${a.quizTitle}: ${a.percentage}% (${a.passed ? 'Passed' : 'Not Passed'})`)
          : ['- No quiz attempts yet.']),
        'USER ASSIGNMENTS:',
        ...(assignments.length
          ? assignments.map(
              (a) =>
                `- ${a.title} (${a.courseTitle}): ${a.status}${a.score !== null ? `, Score: ${a.score}/100` : ''}`
            )
          : ['- No assignments submitted yet.'])
      );
    } else if (user.role === 'instructor') {
      const [instructorCourses, instructorQuizzes, pendingAssignments] = await Promise.all([
        Course.find({ instructorId: user._id })
          .select('title status enrolledCount completionRate')
          .limit(15)
          .lean(),
        Quiz.find({ instructorId: user._id }).select('title passingScore').limit(15).lean(),
        Assignment.countDocuments({ instructorId: user._id, status: 'pending' }),
      ]);

      sections.push(
        'INSTRUCTOR COURSES:',
        ...(instructorCourses.length
          ? instructorCourses.map(
              (c) =>
                `- ${c.title} (${c.status}): ${c.enrolledCount} enrolled, ${c.completionRate}% completion`
            )
          : ['- No courses created yet.']),
        'INSTRUCTOR QUIZZES:',
        ...(instructorQuizzes.length
          ? instructorQuizzes.map((q) => `- ${q.title} (Passing score: ${q.passingScore}%)`)
          : ['- No quizzes created yet.']),
        `PENDING ASSIGNMENTS TO GRADE: ${pendingAssignments}`
      );
    }
  } else {
    sections.push('', 'CURRENT USER: Guest (not logged in).');
  }

  return sections.join('\n');
}