import { Link } from 'react-router-dom';
import { BarChart3, BookOpen, ChevronRight, ClipboardCheck, PlusCircle } from 'lucide-react';

const QUICK_ACTIONS = [
  {
    to: '/instructor/courses/create',
    title: 'Create New Course',
    description: 'Publish modules, video lessons, and learning resources.',
    icon: PlusCircle,
    badgeClass: 'bg-[#EEF2FF] text-primary',
  },
  {
    to: '/instructor/courses',
    title: 'Manage Courses',
    description: 'Edit course details, pricing, and lesson curriculum.',
    icon: BookOpen,
    badgeClass: 'bg-[#DBEAFE] text-[#1D4ED8]',
  },
  {
    to: '/instructor/quizzes/create',
    title: 'Build a Quiz',
    description: 'Add multiple-choice assessments with instant scoring.',
    icon: ClipboardCheck,
    badgeClass: 'bg-[#F5F3FF] text-secondary',
  },
  {
    to: '/instructor/analytics',
    title: 'View Analytics',
    description: 'Inspect enrollment trends and student completion metrics.',
    icon: BarChart3,
    badgeClass: 'bg-[#DCFCE7] text-[#15803D]',
  },
];

export default function QuickActions() {
  return (
    <section aria-label="Quick actions" className="edu-card p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-heading">Quick Actions</h2>
        <p className="text-sm text-text-secondary">
          Jump straight into common instructor workflows
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-start justify-between gap-3 rounded-[12px] border border-border bg-background/60 p-4 transition-colors duration-150 hover:border-primary/40 hover:bg-[#EEF2FF]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
            >
              <div className="space-y-2">
                <div
                  className={[
                    'inline-flex h-10 w-10 items-center justify-center rounded-[10px]',
                    action.badgeClass,
                  ].join(' ')}
                >
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-heading group-hover:text-primary">
                    {action.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                    {action.description}
                  </p>
                </div>
              </div>

              <ChevronRight
                size={16}
                className="mt-1 shrink-0 text-text-muted transition-colors group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}