import { Briefcase, GraduationCap } from 'lucide-react';
import { USER_ROLES } from '@/utils/constants';

const ROLES = [
  {
    value: USER_ROLES.STUDENT,
    label: 'Student',
    icon: GraduationCap,
  },
  {
    value: USER_ROLES.INSTRUCTOR,
    label: 'Instructor',
    icon: Briefcase,
  },
];

export default function RoleSelector({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Select account role"
      className="grid grid-cols-2 gap-3"
    >
      {ROLES.map((role) => {
        const Icon = role.icon;
        const isActive = value === role.value;

        return (
          <button
            key={role.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange?.(role.value)}
            className={[
              'flex h-11 items-center justify-center gap-2 rounded-[12px] border text-sm font-semibold transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8] motion-reduce:transition-none',
              isActive
                ? 'border-transparent bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/25'
                : 'border-white/15 bg-white/[0.04] text-[#CBD5E1] hover:border-white/25 hover:bg-white/[0.08] hover:text-white',
            ].join(' ')}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{role.label}</span>
          </button>
        );
      })}
    </div>
  );
}