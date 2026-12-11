import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, PlayCircle, Search, Star, X } from 'lucide-react';
import { INITIAL_COURSES } from '@/data/courses';
import { courseService } from '@/services/courseService';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'IN'
  );
}

export default function TopCoursesSection({
  searchQuery = '',
  onSearchChange,
  showSearchBar = false,
  onCloseSearch,
}) {
  const [courses, setCourses] = useState(INITIAL_COURSES);

  useEffect(() => {
    let active = true;
    courseService
      .getCourses()
      .then((list) => {
        if (active && Array.isArray(list) && list.length > 0) {
          setCourses(list);
        }
      })
      .catch(() => {
        // Keep seeded courses on initial public load if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const displayedCourses = useMemo(() => {
    const published = courses.filter((c) => c.status === 'published');
    const source = published.length > 0 ? published : courses;
    const normalized = searchQuery.trim().toLowerCase();

    const filtered = normalized
      ? source.filter(
          (c) =>
            c.title.toLowerCase().includes(normalized) ||
            c.category.toLowerCase().includes(normalized)
        )
      : source;

    return filtered.slice(0, 4);
  }, [courses, searchQuery]);

  return (
    <section id="courses" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
            <span className="h-0.5 w-5 rounded-full bg-[#7C3AED]" aria-hidden="true" />
            <span>Popular Courses</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Explore Our Top Courses
          </h2>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Discover highly rated courses and start your learning journey today.
          </p>
        </div>

        <Link
          to="/student/courses"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#818CF8]"
        >
          <span>View All Courses</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      {/* Expandable Search Input */}
      {showSearchBar && (
        <div className="mb-6 flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md sm:max-w-md">
          <Search size={16} className="shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search courses by title or category..."
            aria-label="Search landing page courses"
            autoFocus
            className="w-full bg-transparent text-sm text-white placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              onSearchChange?.('');
              onCloseSearch?.();
            }}
            aria-label="Close course search"
            className="rounded-full p-1 text-[#94A3B8] hover:bg-white/10 hover:text-white"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 4-Card Grid */}
      {displayedCourses.length === 0 ? (
        <div className="rounded-[16px] border border-dashed border-white/15 bg-white/[0.03] p-10 text-center text-sm text-[#94A3B8]">
          No courses matched &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {displayedCourses.map((course, index) => (
            <article
              key={course.id}
              className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-white/10 bg-[#11152C]/85 transition-colors duration-150 hover:border-[#7C3AED]/60"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video w-full overflow-hidden bg-[#090B1A]">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
                {index === 0 && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
                    <Flame size={11} aria-hidden="true" />
                    <span>Bestseller</span>
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="line-clamp-2 text-base font-semibold text-white">
                    {course.title}
                  </h3>

                  <div className="mt-2.5 flex items-center gap-4 text-xs text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1">
                      <PlayCircle size={13} className="text-[#818CF8]" aria-hidden="true" />
                      <span>{course.duration}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star size={13} className="text-[#F59E0B]" fill="#F59E0B" aria-hidden="true" />
                      <span className="font-semibold text-white">
                        {course.rating > 0 ? course.rating : '4.8'}
                      </span>
                      <span>({course.reviewsCount || 24})</span>
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4F46E5]/30 text-[11px] font-bold text-[#C7D2FE]">
                      {getInitials(course.instructorName)}
                    </span>
                    <span className="truncate text-xs text-[#CBD5E1]">
                      By {course.instructorName}
                    </span>
                  </div>

                  <Link
                    to={`/student/courses/${course.id}`}
                    aria-label={`Explore ${course.title}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}