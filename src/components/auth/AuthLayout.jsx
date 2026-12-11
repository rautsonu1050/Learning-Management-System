import { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import LandingNavbar from '@/components/landing/LandingNavbar';

export default function AuthLayout({
  badgeIcon: BadgeIcon = null,
  badgeText,
  titleLine1,
  titleHighlight,
  description,
  features = [],
  cardIcon: CardIcon = null,
  cardTitle,
  cardSubtitle,
  children,
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#090B1A] text-white">
      <LandingNavbar />

      {/* Subtle Aurora Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-28 h-[380px] w-[380px] rounded-full bg-[#4F46E5]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-[420px] w-[420px] rounded-full bg-[#7C3AED]/20 blur-3xl"
      />

      <main className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-14">
        {/* Left Welcome & Highlights */}
        <section className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-[#E2E8F0]">
            {BadgeIcon && (
              <BadgeIcon size={14} className="text-[#A78BFA]" aria-hidden="true" />
            )}
            <span>{badgeText}</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
            {titleLine1}{' '}
            <span className="bg-gradient-to-r from-[#818CF8] via-[#A78BFA] to-[#C084FC] bg-clip-text text-transparent">
              {titleHighlight}
            </span>
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            {description}
          </p>

          <ul className="space-y-3.5 pt-1">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <li key={feat.label} className="flex items-center gap-3.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4F46E5]/35 to-[#7C3AED]/35 text-[#A78BFA] ring-1 ring-white/15">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium text-[#E2E8F0]">
                    {feat.label}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* 3D Education Illustration */}
          <div className="pt-2">
            {!imgError ? (
              <div className="relative w-56 overflow-hidden rounded-2xl sm:w-64">
                <img
                  src="/images/auth-edu-3d.jpg"
                  alt="3D EduLearn graduation cap and books illustration"
                  onError={() => setImgError(true)}
                  className="w-full object-contain mix-blend-lighten"
                />
              </div>
            ) : (
              <div className="inline-flex h-24 w-24 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#4F46E5]/30 to-[#7C3AED]/30 text-[#C4B5FD]">
                <GraduationCap size={44} aria-hidden="true" />
              </div>
            )}
          </div>
        </section>

        {/* Right Glassmorphic Auth Card */}
        <section className="lg:col-span-6">
          <div className="mx-auto w-full max-w-md rounded-[22px] border border-white/15 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="mb-6 flex items-start gap-3.5">
              {CardIcon && (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/25">
                  <CardIcon size={20} aria-hidden="true" />
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">{cardTitle}</h2>
                <p className="mt-0.5 text-xs text-[#94A3B8] sm:text-sm">{cardSubtitle}</p>
              </div>
            </div>

            {children}
          </div>
        </section>
      </main>
    </div>
  );
}