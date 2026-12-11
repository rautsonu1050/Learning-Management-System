import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  X,
} from 'lucide-react';
import useAuth from '@/hooks/useAuth';

const STUDENT_NAV_GROUPS = [
  {
    label: 'Learning',
    items: [
      { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/student/courses', label: 'Browse Courses', icon: Compass, end: true },
      { to: '/student/my-learning', label: 'My Learning', icon: BookOpen },
      { to: '/student/quizzes', label: 'Quizzes', icon: ClipboardCheck },
      { to: '/student/assignments', label: 'Assignments', icon: FileText },
      { to: '/student/progress', label: 'My Progress', icon: BarChart3 },
      { to: '/student/certificates', label: 'Certificates', icon: Award },
    ],
  },
  {
    label: 'Communication',
    items: [
      { to: '/student/messages', label: 'Messages', icon: MessageSquare },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/student/settings', label: 'Profile Settings', icon: Settings }],
  },
];

export default function StudentSidebar({ isOpen = false, onClose }) {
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
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#11143A]/60 lg:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Student sidebar navigation"
        className={[
          'fixed inset-y-0 left-0 z-50 flex h-screen w-[250px] flex-col bg-sidebar text-white transition-transform duration-200 motion-reduce:transition-none',
          'lg:z-40 lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        {/* Brand Header (72px) */}
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <NavLink
            to="/student/dashboard"
            onClick={handleLinkClick}
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <img src="/logo.svg" alt="EduLearn logo" width={34} height={34} />
            <div>
              <span className="block text-base font-bold leading-none text-white">
                EduLearn
              </span>
              <span className="mt-0.5 block text-[11px] font-medium text-[#94A3B8]">
                Learn &bull; Practice &bull; Grow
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
          {STUDENT_NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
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
        <div className="shrink-0 border-t border-white/10 p-3">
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