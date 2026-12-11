import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  GraduationCap,
  PlayCircle,
  Quote,
  Star,
  Trophy,
} from 'lucide-react';

const STEPS = [
  {
    number: '1',
    title: 'Create an Account',
    description: 'Sign up for free as a Student or Instructor in seconds.',
    icon: BookOpen,
  },
  {
    number: '2',
    title: 'Choose a Course',
    description: 'Explore top-rated courses across development, design, and data.',
    icon: PlayCircle,
  },
  {
    number: '3',
    title: 'Start Learning',
    description: 'Watch video lessons, complete quizzes, and earn verified certificates.',
    icon: Trophy,
  },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'CSE Student',
    initials: 'PS',
    quote:
      'EduLearn has completely transformed my learning journey. The structured courses and quizzes make concepts stick.',
  },
  {
    name: 'Rahul Mehta',
    role: 'Full Stack Developer',
    initials: 'RM',
    quote:
      'Clean platform with excellent content and progress tracking. Highly recommended for upskilling.',
  },
  {
    name: 'Sneha Verma',
    role: 'B.Tech Student',
    initials: 'SV',
    quote:
      'Easy to use, very well designed, and responsive on both my laptop and phone.',
  },
];

const FAQS = [
  {
    q: 'How do I earn an EduLearn Certificate of Completion?',
    a: 'Enroll in any course and complete 100% of its lessons. Video lessons auto-complete at 90% watched, and your verified certificate unlocks immediately on your Certificates page.',
  },
  {
    q: 'Can employers verify my EduLearn certificate?',
    a: 'Yes. Every certificate includes a unique reference number and a scannable QR code that opens the public verification page with your name, course, grade, and issue date.',
  },
  {
    q: 'Do instructor updates show up automatically for students?',
    a: 'Yes. Whenever an instructor publishes or updates a course, lesson video, assignment, or quiz, students receive a live notification and updated content.',
  },
  {
    q: 'Is EduLearn responsive on mobile and tablets?',
    a: 'Yes. Dashboards, video lessons, quizzes, and certificate previews adapt cleanly across desktop, laptop, tablet, and mobile screens.',
  },
];

export default function HowItWorksAndTestimonials({ onReadMoreReviews }) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  return (
    <>
      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-10 rounded-[20px] border border-white/10 bg-white/[0.02] p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              <span className="h-0.5 w-5 rounded-full bg-[#8B6AE8]" aria-hidden="true" />
              <span>How It Works</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Start Learning in 3 Simple Steps
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Get started with EduLearn in just a few clicks and track every milestone.
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#5428D8] to-[#8B6AE8] px-6 text-xs font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Get Started</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-stretch justify-between gap-6 md:flex-row md:items-center lg:col-span-8">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Fragment key={step.number}>
                  <div className="flex flex-1 flex-col items-center text-center">
                    <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-[#5428D8] to-[#8B6AE8] text-xs font-bold text-white shadow">
                      {step.number}
                    </span>
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-[#A78BFA]">
                      <Icon size={24} aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-semibold text-white">{step.title}</h3>
                    <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-[#94A3B8]">
                      {step.description}
                    </p>
                  </div>

                  {index < STEPS.length - 1 && (
                    <ArrowRight
                      size={18}
                      aria-hidden="true"
                      className="hidden shrink-0 text-[#64748B] md:block"
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section
        id="testimonials"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              <span className="h-0.5 w-5 rounded-full bg-[#8B6AE8]" aria-hidden="true" />
              <span>What Our Students Say</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Trusted by 10K+ Learners
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Join thousands of students and instructors building real-world skills.
            </p>
            <button
              type="button"
              onClick={onReadMoreReviews}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6AE8]"
            >
              <span>Read More Reviews</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:col-span-8">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.name}
                className="flex flex-col justify-between gap-4 rounded-[16px] border border-white/10 bg-[#11143A]/85 p-6"
              >
                <div className="space-y-3">
                  <Quote size={20} className="text-[#8B6AE8]" aria-hidden="true" />
                  <p className="text-xs italic leading-relaxed text-[#E2E8F0]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5428D8]/40 text-xs font-bold text-[#F0EBFF]">
                      {item.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-[#94A3B8]">{item.role}</p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-0.5 text-[#D6A83F]"
                    aria-label="5 out of 5 stars"
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} size={11} fill="#D6A83F" aria-hidden="true" />
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D6A83F]">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Everything You Need to Know
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-[16px] border border-white/10 bg-[#11143A]/75"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-white transition-colors hover:bg-white/[0.03]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={[
                        'shrink-0 text-[#8B6AE8] transition-transform duration-200',
                        isOpen ? 'rotate-180' : '',
                      ].join(' ')}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-6 py-4 text-xs leading-relaxed text-[#CBD5E1]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Gradient CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[22px] border border-white/15 bg-gradient-to-r from-[#11143A] via-[#2D1B69] to-[#5428D8] px-6 py-8 sm:px-10">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#F5E6B8] sm:flex">
                <GraduationCap size={28} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">
                  Ready to Start Your Learning Journey?
                </h2>
                <p className="mt-1 text-sm text-[#CBD5E1]">
                  Join EduLearn today and unlock courses, quizzes, and verified certificates.
                </p>
              </div>
            </div>

            <Link
              to="/register"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#5428D8] to-[#8B6AE8] px-6 text-sm font-bold text-white shadow-lg transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Get Started Free</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#090B1A] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#94A3B8] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="EduLearn logo" width={24} height={24} />
            <span>
              &copy; {new Date().getFullYear()} EduLearn LMS &bull; Learn &bull; Practice &bull; Grow
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#courses" className="hover:text-white">
              Courses
            </a>
            <a href="#faq" className="hover:text-white">
              FAQ
            </a>
            <Link to="/login" className="hover:text-white">
              Login
            </Link>
            <Link to="/register" className="hover:text-white">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}