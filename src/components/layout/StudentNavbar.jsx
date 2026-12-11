import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, Settings, X } from 'lucide-react';
import SearchBar from '@/components/common/SearchBar';
import useAuth from '@/hooks/useAuth';
import {
  LIVE_SYNC_EVENT,
  NOTIF_EVENT,
  notificationService,
} from '@/services/notificationService';
import { USER_ROLES } from '@/utils/constants';
import { formatRelativeTime } from '@/utils/formatDate';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'ST'
  );
}

export default function StudentNavbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [searchValue, setSearchValue] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [liveToast, setLiveToast] = useState(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const latestNotifIdRef = useRef(null);
  const hasLoadedRef = useRef(false);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const refreshNotifications = useCallback(async () => {
    const list = await notificationService.getForRole(USER_ROLES.STUDENT);
    const normalized = Array.isArray(list) ? list : [];
    setNotifications(normalized);

    const newest = normalized[0];
    if (newest) {
      if (hasLoadedRef.current && latestNotifIdRef.current !== newest.id && newest.unread) {
        setLiveToast(newest);
        window.dispatchEvent(new Event(LIVE_SYNC_EVENT));
      }
      latestNotifIdRef.current = newest.id;
    }
    hasLoadedRef.current = true;
  }, []);

  useEffect(() => {
    refreshNotifications();
    const intervalId = setInterval(refreshNotifications, 10000);

    const handleFocus = () => {
      refreshNotifications();
      window.dispatchEvent(new Event(LIVE_SYNC_EVENT));
    };

    window.addEventListener(NOTIF_EVENT, refreshNotifications);
    window.addEventListener('storage', refreshNotifications);
    window.addEventListener('focus', handleFocus);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener(NOTIF_EVENT, refreshNotifications);
      window.removeEventListener('storage', refreshNotifications);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshNotifications]);

  useEffect(() => {
    if (!liveToast) return undefined;
    const timer = setTimeout(() => setLiveToast(null), 6000);
    return () => clearTimeout(timer);
  }, [liveToast]);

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
        ? `/student/courses?q=${encodeURIComponent(trimmed)}`
        : '/student/courses'
    );
  };

  const handleMarkAllRead = async () => {
    const updated = await notificationService.markAllRead(USER_ROLES.STUDENT);
    setNotifications(Array.isArray(updated) ? updated : []);
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-30 flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:left-[250px] lg:px-8">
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
            placeholder="Browse courses and press Enter..."
            ariaLabel="Search student course catalog"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotifOpen((prev) => !prev);
              setIsProfileOpen(false);
              refreshNotifications();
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
            <div className="absolute right-0 mt-2 w-80 rounded-[16px] border border-border bg-surface p-3 shadow-modal">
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

              {notifications.length === 0 ? (
                <p className="py-4 text-center text-xs text-text-secondary">
                  No notifications yet.
                </p>
              ) : (
                <ul className="max-h-72 space-y-1.5 overflow-y-auto">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNotifOpen(false);
                          if (item.link) navigate(item.link);
                        }}
                        className={[
                          'w-full rounded-[10px] px-3 py-2 text-left text-xs transition-colors hover:bg-[#F0EBFF]',
                          item.unread ? 'bg-[#F0EBFF]/75' : 'bg-background/60',
                        ].join(' ')}
                      >
                        <p className="font-medium text-heading">{item.title}</p>
                        <p className="mt-0.5 text-[11px] text-text-secondary">
                          {formatRelativeTime(item.createdAt)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Profile Menu */}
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
                {user?.name || 'Student'}
              </p>
              <p className="text-[11px] leading-tight text-text-secondary">
                {user?.title || 'Student'}
              </p>
            </div>
            <ChevronDown size={15} className="text-text-muted" aria-hidden="true" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-[16px] border border-border bg-surface p-2 shadow-modal">
              <div className="border-b border-border px-3 py-2">
                <p className="text-sm font-semibold text-heading">{user?.name}</p>
                <p className="truncate text-xs text-text-secondary">{user?.email}</p>
              </div>
              <div className="mt-1 space-y-1">
                <Link
                  to="/student/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-text-primary transition-colors hover:bg-background hover:text-heading"
                >
                  <Settings size={15} aria-hidden="true" />
                  <span>Profile Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-danger transition-colors hover:bg-[#FEF2F2]"
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Instructor Update Toast */}
      {liveToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-[16px] border border-primary/30 bg-surface p-4 shadow-modal"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0EBFF] text-primary">
            <Bell size={16} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-heading">{liveToast.title}</p>
            {liveToast.link && (
              <button
                type="button"
                onClick={() => {
                  const target = liveToast.link;
                  setLiveToast(null);
                  navigate(target);
                }}
                className="mt-1 text-xs font-semibold text-primary hover:underline"
              >
                Open update
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setLiveToast(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-text-muted hover:bg-background hover:text-heading"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </header>
  );
}