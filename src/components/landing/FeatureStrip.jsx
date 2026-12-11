import { Award, BarChart3, Clock, PlayCircle } from 'lucide-react';

const FEATURES = [
  {
    title: 'Expert-Led Courses',
    description: 'Learn from industry experts with structured modules and video lessons.',
    icon: PlayCircle,
    iconBg: 'bg-[#4F46E5]/20 text-[#818CF8]',
  },
  {
    title: 'Track Progress',
    description: 'Monitor your learning journey with real-time completion analytics.',
    icon: BarChart3,
    iconBg: 'bg-[#7C3AED]/20 text-[#A78BFA]',
  },
  {
    title: 'Get Certified',
    description: 'Complete assessments and earn verifiable skill milestones.',
    icon: Award,
    iconBg: 'bg-[#2563EB]/20 text-[#60A5FA]',
  },
  {
    title: 'Learn Anywhere',
    description: 'Responsive workspace across desktop, tablet, and mobile devices.',
    icon: Clock,
    iconBg: 'bg-[#16A34A]/20 text-[#4ADE80]',
  },
];

export default function FeatureStrip() {
  return (
    <section id="features" aria-label="Platform highlights" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 rounded-[18px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
        {FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-3.5 rounded-[12px] p-2 transition-colors hover:bg-white/[0.03]"
            >
              <div
                className={[
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-white/10',
                  item.iconBg,
                ].join(' ')}
              >
                <Icon size={20} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">{item.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}