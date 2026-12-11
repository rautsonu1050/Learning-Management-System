import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play, Zap } from 'lucide-react';

const STUDENT_AVATARS = [
  { initials: 'AR', bg: 'bg-[#4F46E5]' },
  { initials: 'ML', bg: 'bg-[#7C3AED]' },
  { initials: 'LP', bg: 'bg-[#2563EB]' },
  { initials: 'SM', bg: 'bg-[#16A34A]' },
];

export default function HeroSection({ onWatchDemo }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden pb-14 pt-12 sm:pt-16 lg:pb-20 lg:pt-20"
    >
      {/* Subtle Ambient Violet/Indigo Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#7C3AED]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-24 h-[300px] w-[300px] rounded-full bg-[#4F46E5]/15 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Copy & CTAs */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#E2E8F0]">
            <Zap size={14} className="text-[#A78BFA]" aria-hidden="true" />
            <span>Learn &bull; Practice &bull; Grow</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
            Upgrade Your Skills with{' '}
            <span className="bg-gradient-to-r from-[#818CF8] via-[#A78BFA] to-[#C084FC] bg-clip-text text-transparent">
              EduLearn
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
            Modern LMS platform to learn new skills, take interactive quizzes, submit
            assignments, and track your learning progress &mdash; anytime, anywhere.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              to="/register"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-6 text-sm font-semibold text-white shadow-lg shadow-[#4F46E5]/25 transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#090B1A]"
            >
              <span>Start Learning Free</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={onWatchDemo}
              className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
                <Play size={13} className="ml-0.5 text-[#A78BFA]" aria-hidden="true" />
              </span>
              <span>Watch Demo</span>
            </button>
          </div>

          {/* Social Proof Stack */}
          <div className="flex items-center gap-3.5 pt-2">
            <div className="flex -space-x-2.5">
              {STUDENT_AVATARS.map((item) => (
                <span
                  key={item.initials}
                  aria-hidden="true"
                  className={[
                    'inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#090B1A] text-xs font-bold text-white',
                    item.bg,
                  ].join(' ')}
                >
                  {item.initials}
                </span>
              ))}
            </div>
            <div className="text-xs leading-snug">
              <p className="font-bold text-white">10K+ Students</p>
              <p className="text-[#94A3B8]">already learning with us</p>
            </div>
          </div>
        </div>

        {/* Right Hero Visual */}
        <div className="relative lg:col-span-6">
          <div className="relative overflow-hidden rounded-[22px] border border-white/15 bg-[#0F172A]/80 shadow-2xl">
            <img
              src="https://edulearn.it/cdn/shop/files/kookko.png?v=1792743496&width=3840"
              alt="Student learning online with EduLearn on a laptop"
              className="aspect-video w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B1A]/80 via-transparent to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-[14px] border border-white/15 bg-[#090B1A]/80 px-4 py-2.5 backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-medium text-white">
                <CheckCircle2 size={15} className="text-[#4ADE80]" aria-hidden="true" />
                <span>Interactive Courses, Quizzes &amp; Real-Time Progress</span>
              </div>
              <span className="hidden rounded-full bg-[#4F46E5]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#C7D2FE] sm:inline">
                Live LMS
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}