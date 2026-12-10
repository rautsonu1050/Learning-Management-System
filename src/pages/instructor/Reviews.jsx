import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Star } from 'lucide-react';
import Button from '@/components/common/Button';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import { formatShortDate } from '@/utils/formatDate';

const STORAGE_KEY = `${import.meta.env.VITE_STORAGE_PREFIX || 'edulearn_'}reviews`;

const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    studentName: 'Maya Lin',
    courseTitle: 'React 19 & Modern Frontend Architecture',
    rating: 5,
    comment:
      'Clear walkthrough of Context memoization and protected routing patterns. The lab exercises made everything click.',
    createdAt: '2026-12-08T10:30:00Z',
    reply: 'Thank you, Maya! Glad the architecture labs were helpful.',
  },
  {
    id: 'rev-2',
    studentName: 'Ethan Brooks',
    courseTitle: 'Design Systems with Tailwind CSS v4',
    rating: 5,
    comment:
      'The centralized token setup and accessibility modal checklists are directly reusable in my day-to-day work.',
    createdAt: '2026-12-06T15:45:00Z',
    reply: '',
  },
  {
    id: 'rev-3',
    studentName: 'Liam Patel',
    courseTitle: 'Node.js, Express & MongoDB Backend APIs',
    rating: 4,
    comment:
      'Great API layering structure. Would love one more lesson on automated integration testing with Vitest.',
    createdAt: '2026-12-03T11:20:00Z',
    reply: '',
  },
];

function readReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REVIEWS));
      return INITIAL_REVIEWS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_REVIEWS;
  } catch {
    return INITIAL_REVIEWS;
  }
}

export default function Reviews() {
  const [reviews, setReviews] = useState(readReviews);
  const [query, setQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [replyDrafts, setReplyDrafts] = useState({});

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  }, [reviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '0.0';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return reviews.filter((rev) => {
      const matchesQuery =
        !normalized ||
        rev.studentName.toLowerCase().includes(normalized) ||
        rev.courseTitle.toLowerCase().includes(normalized) ||
        rev.comment.toLowerCase().includes(normalized);
      const matchesRating =
        ratingFilter === 'all' ||
        (ratingFilter === '5' && rev.rating === 5) ||
        (ratingFilter === '4' && rev.rating === 4) ||
        (ratingFilter === '3-below' && rev.rating <= 3);
      return matchesQuery && matchesRating;
    });
  }, [reviews, query, ratingFilter]);

  const handleSaveReply = (reviewId) => {
    const text = (replyDrafts[reviewId] || '').trim();
    if (!text) return;
    setReviews((prev) =>
      prev.map((rev) => (rev.id === reviewId ? { ...rev, reply: text } : rev))
    );
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Course Reviews"
        subtitle={`Average rating ${averageRating} / 5.0 across ${reviews.length} verified reviews.`}
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Reviews' },
        ]}
      />

      <section className="edu-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search reviews by course or student..."
          ariaLabel="Search course reviews"
          className="sm:max-w-xs"
        />

        <select
          aria-label="Filter reviews by rating"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3-below">3 Stars &amp; Below</option>
        </select>
      </section>

      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="edu-card p-10 text-center text-sm text-text-secondary">
            No reviews match your current filters.
          </div>
        ) : (
          filteredReviews.map((review) => (
            <article key={review.id} className="edu-card space-y-3 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-heading">{review.studentName}</p>
                  <p className="text-xs text-text-secondary">
                    {review.courseTitle} &middot; {formatShortDate(review.createdAt)}
                  </p>
                </div>

                <div
                  aria-label={`Rated ${review.rating} out of 5 stars`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#B45309]"
                >
                  <Star size={13} fill="currentColor" aria-hidden="true" />
                  <span>{review.rating}.0</span>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-text-primary">{review.comment}</p>

              {review.reply ? (
                <div className="rounded-[10px] border border-border bg-background p-3.5 text-xs">
                  <p className="font-semibold text-primary">Your Reply</p>
                  <p className="mt-1 text-text-primary">{review.reply}</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                  <input
                    type="text"
                    value={replyDrafts[review.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [review.id]: e.target.value,
                      }))
                    }
                    placeholder="Write a public instructor reply..."
                    aria-label={`Reply to ${review.studentName}`}
                    className="h-9 flex-1 rounded-[10px] border border-border bg-surface px-3 text-xs text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<MessageSquare size={14} />}
                    onClick={() => handleSaveReply(review.id)}
                  >
                    Post Reply
                  </Button>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}