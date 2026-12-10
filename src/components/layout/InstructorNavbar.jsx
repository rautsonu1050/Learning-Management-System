import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, Settings } from 'lucide-react';
import SearchBar from '@/components/common/SearchBar';
import useAuth from '@/hooks/useAuth';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'New enrollment in React 19 Architecture',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Maya Lin completed Module 2 Quiz (95%)',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'New 5-star course review received',
    time: '4h ago',
    unread: false,
  },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'IN';
}

export default function InstructorNavbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [searchValue, setSearchValue] = useState('');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((item) => item.unread).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsNotifOpen(false);
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchValue.trim();
    navigate(
      trimmed
        ? `/instructor/courses?q=${encodeURIComponent(trimmed)}`
        : '/instructor/courses'
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile Menu + Search */}
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface text-text-primary transition-colors duration-150 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <form onSubmit={handleSearchSubmit} className="hidden w-full max-w-sm sm:block">
          <SearchBar
            value={searchValue}
            onChange={setSearchValue}
            placeholder="Search courses or press Enter..."
            ariaLabel="Search instructor courses"
          />
        </form>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotifOpen((prev) => !prev);
              setIsProfileOpen(false);
            }}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
            aria-expanded={isNotifOpen}
            aria-haspopup="true"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-border bg-surface text-text-secondary transition-colors duration-150 hover:bg-background hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Bell size={18} aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-surface"
              />
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-[12px] border border-border bg-surface p-3 shadow-modal">
              <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
                <span className="text-sm font-semibold text-heading">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium text-primary hover:text-primary-hover hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <ul className="space-y-1.5">
                {notifications.map((item) => (
                  <li
                    key={item.id}
                    className={[
                      'rounded-[10px] px-3 py-2 text-xs transition-colors',
                      item.unread ? 'bg-[#EEF2FF]/70' : 'bg-background/60',
                    ].join(' ')}
                  >
                    <p className="font-medium text-heading">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-text-secondary">{item.time}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Instructor Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen((prev) => !prev);
              setIsNotifOpen(false);
            }}
            aria-expanded={isProfileOpen}
            aria-haspopup="true"
            className="flex items-center gap-2.5 rounded-[10px] border border-border bg-surface py-1.5 pl-1.5 pr-2.5 transition-colors duration-150 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
              {getInitials(user?.name)}
            </span>
            <div className="hidden text-left md:block">
              <p className="text-xs font-semibold leading-tight text-heading">
                {user?.name || 'Instructor'}
              </p>
              <p className="text-[11px] leading-tight text-text-secondary">
                {user?.title || 'Instructor'}
              </p>
            </div>
            <ChevronDown size={15} className="text-text-muted" aria-hidden="true" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-[12px] border border-border bg-surface p-2 shadow-modal">
              <div className="border-b border-border px-3 py-2">
                <p className="text-sm font-semibold text-heading">{user?.name}</p>
                <p className="truncate text-xs text-text-secondary">{user?.email}</p>
              </div>
              <div className="mt-1 space-y-1">
                <Link
                  to="/instructor/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm text-text-primary transition-colors hover:bg-background hover:text-heading"
                >
                  <Settings size={15} aria-hidden="true" />
                  <span>Profile &amp; Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm text-danger transition-colors hover:bg-[#FEF2F2]"
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}