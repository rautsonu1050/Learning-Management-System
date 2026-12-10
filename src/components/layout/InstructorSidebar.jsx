import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PlusCircle,
  Settings,
  Star,
  Users,
  X,
} from 'lucide-react';
import useAuth from '@/hooks/useAuth';

const INSTRUCTOR_NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/instructor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/instructor/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Teaching',
    items: [
      { to: '/instructor/courses', label: 'My Courses', icon: BookOpen, end: true },
      { to: '/instructor/courses/create', label: 'Create Course', icon: PlusCircle },
      { to: '/instructor/quizzes', label: 'Quizzes', icon: ClipboardCheck },
      { to: '/instructor/assignments', label: 'Assignments', icon: FileText },
    ],
  },
  {
    label: 'Community & Revenue',
    items: [
      { to: '/instructor/students', label: 'Students', icon: Users },
      { to: '/instructor/reviews', label: 'Reviews', icon: Star },
      { to: '/instructor/messages', label: 'Messages', icon: MessageSquare },
      { to: '/instructor/payments', label: 'Payments', icon: CreditCard },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/instructor/settings', label: 'Settings', icon: Settings }],
  },
];

export default function InstructorSidebar({ isOpen = false, onClose }) {
  const { logout } = useAuth();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLinkClick = () => {
    onClose?.();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/60 lg:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Instructor sidebar navigation"
        className={[
          'fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-sidebar text-white transition-transform duration-200 motion-reduce:transition-none',
          'lg:static lg:z-auto lg:translate-x-0 lg:shrink-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <NavLink
            to="/instructor/dashboard"
            onClick={handleLinkClick}
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <img src="/logo.svg" alt="EduLearn logo" width={34} height={34} />
            <div>
              <span className="block text-base font-bold leading-none text-white">
                EduLearn
              </span>
              <span className="mt-0.5 block text-[11px] font-medium text-[#94A3B8]">
                Instructor Studio
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {INSTRUCTOR_NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={handleLinkClick}
                        className={({ isActive }) =>
                          [
                            'flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 motion-reduce:transition-none',
                            isActive
                              ? 'bg-primary text-white shadow-xs'
                              : 'text-[#CBD5E1] hover:bg-white/10 hover:text-white',
                          ].join(' ')
                        }
                      >
                        <Icon size={18} className="shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer Sign Out */}
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-[#CBD5E1] transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 motion-reduce:transition-none"
          >
            <LogOut size={18} className="shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}