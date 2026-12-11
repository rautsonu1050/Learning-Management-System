import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Modal from '@/components/common/Modal';
import FeatureStrip from '@/components/landing/FeatureStrip';
import HeroSection from '@/components/landing/HeroSection';
import HowItWorksAndTestimonials from '@/components/landing/HowItWorksAndTestimonials';
import LandingNavbar from '@/components/landing/LandingNavbar';
import TopCoursesSection from '@/components/landing/TopCoursesSection';

export default function LandingPage() {
  const { hash, state } = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [isReviewsOpen, setIsReviewsOpen] = useState(false);

  useEffect(() => {
    const targetId = state?.scrollTo || (hash ? hash.replace('#', '') : '');
    if (!targetId) return undefined;

    if (state?.openSearch || targetId === 'courses') {
      setShowSearchBar(Boolean(state?.openSearch));
    }

    const timer = setTimeout(() => {
      if (targetId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);

    return () => clearTimeout(timer);
  }, [hash, state]);

  const handleSearchClick = () => {
    setShowSearchBar(true);
    document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090B1A] text-white">
      <LandingNavbar onSearchClick={handleSearchClick} />

      <main>
        <HeroSection onWatchDemo={() => setIsDemoOpen(true)} />
        <FeatureStrip />
        <TopCoursesSection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          showSearchBar={showSearchBar}
          onCloseSearch={() => setShowSearchBar(false)}
        />
        <HowItWorksAndTestimonials onReadMoreReviews={() => setIsReviewsOpen(true)} />
      </main>

      <Modal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        title="EduLearn Platform Walkthrough"
        description="See how instructors create courses and students track progress."
        size="lg"
      >
        <video
          src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
          controls
          className="aspect-video w-full rounded-[10px] bg-black"
        />
      </Modal>

      <Modal
        isOpen={isReviewsOpen}
        onClose={() => setIsReviewsOpen(false)}
        title="Student Feedback Highlights"
        description="Verified reviews from learners across our web and design tracks."
        size="md"
      >
        <ul className="space-y-3 text-sm text-text-primary">
          <li className="rounded-[10px] border border-border bg-background p-3.5">
            <p className="font-semibold text-heading">Priya Sharma &middot; 5.0/5</p>
            <p className="mt-1 text-xs text-text-secondary">
              &ldquo;The React 19 modules and instant quiz explanations made complex concepts easy.&rdquo;
            </p>
          </li>
          <li className="rounded-[10px] border border-border bg-background p-3.5">
            <p className="font-semibold text-heading">Rahul Mehta &middot; 5.0/5</p>
            <p className="mt-1 text-xs text-text-secondary">
              &ldquo;Super clean UI and real-time assignment grading from instructors.&rdquo;
            </p>
          </li>
          <li className="rounded-[10px] border border-border bg-background p-3.5">
            <p className="font-semibold text-heading">Sneha Verma &middot; 5.0/5</p>
            <p className="mt-1 text-xs text-text-secondary">
              &ldquo;Works smoothly on both my laptop and phone with clear progress bars.&rdquo;
            </p>
          </li>
        </ul>
      </Modal>
    </div>
  );
}