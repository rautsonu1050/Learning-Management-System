import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, Search, X } from 'lucide-react';
import useAuth from '@/hooks/useAuth';
import { getRoleHomePath } from '@/routes/ProtectedRoute';

const NAV_LINKS = [
  { label: 'Home', hash: 'home' },
  { label: 'Courses', hash: 'courses' },
  { label: 'Features', hash: 'features' },
  { label: 'How It Works', hash: 'how-it-works' },
  { label: 'Testimonials', hash: 'testimonials' },
];

export default function LandingNavbar({ onSearchClick }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleSectionNav = (hash) => {
    setMobileOpen(false);
    if (isHomePage) {
      if (hash === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (hash === 'home') {
      navigate('/', { state: { scrollTo: 'home' } });
    } else {
      navigate(`/#${hash}`, { state: { scrollTo: hash } });
    }
  };

  const handleSearch = () => {
    setMobileOpen(false);
    if (isHomePage && onSearchClick) {
      onSearchClick();
    } else {
      navigate('/#courses', { state: { scrollTo: 'courses', openSearch: true } });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090B1A]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => handleSectionNav('home')}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]"
        >
          <img src="/logo.svg" alt="EduLearn logo" width={34} height={34} />
          <span className="text-lg font-bold tracking-tight text-white">EduLearn</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleSectionNav(item.hash)}
              className={[
                'rounded px-1 py-0.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]',
                isHomePage && item.hash === 'home'
                  ? 'text-white'
                  : 'text-[#CBD5E1] hover:text-white',
              ].join(' ')}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={handleSearch}
            aria-label="Search courses"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]"
          >
            <Search size={16} aria-hidden="true" />
          </button>

          {isAuthenticated && user ? (
            <Link
              to={getRoleHomePath(user.role)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Dashboard</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className={[
                  'inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]',
                  location.pathname === '/login'
                    ? 'border-[#818CF8] bg-[#4F46E5]/20'
                    : 'border-white/20 hover:bg-white/10',
                ].join(' ')}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Get Started</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white lg:hidden"
        >
          {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B0E23] px-4 py-4 lg:hidden">
          <nav className="flex flex-col space-y-2">
            {NAV_LINKS.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleSectionNav(item.hash)}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#CBD5E1] hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            {isAuthenticated && user ? (
              <Link
                to={getRoleHomePath(user.role)}
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-sm font-semibold text-white"
              >
                <span>Go to Dashboard</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-white/20 text-sm font-medium text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-sm font-semibold text-white"
                >
                  <span>Get Started</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}