import { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, Table2 } from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Pagination from '@/components/common/Pagination';
import SearchBar from '@/components/common/SearchBar';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PageHeader from '@/components/layout/PageHeader';
import StudentCard from '@/components/students/StudentCard';
import StudentTable from '@/components/students/StudentTable';
import { studentService } from '@/services/studentService';

const STUDENTS_PAGE_SIZE = 6;

export default function Students() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    studentService.getAllStudents().then((list) => {
      if (active) {
        setStudents(list);
        setIsLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return students.filter((student) => {
      const matchesQuery =
        !normalized ||
        student.name.toLowerCase().includes(normalized) ||
        student.email.toLowerCase().includes(normalized);
      const matchesStatus =
        statusFilter === 'all' || student.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [students, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / STUDENTS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = filteredStudents.slice(
    (safePage - 1) * STUDENTS_PAGE_SIZE,
    safePage * STUDENTS_PAGE_SIZE
  );

  return (
    <DashboardLayout>
      <PageHeader
        title="Enrolled Students"
        subtitle="Monitor student progress, average quiz scores, and recent learning activity."
        breadcrumbs={[
          { label: 'Dashboard', to: '/instructor/dashboard' },
          { label: 'Students' },
        ]}
      />

      <section className="edu-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={query}
          onChange={(val) => {
            setQuery(val);
            setCurrentPage(1);
          }}
          placeholder="Search students by name or email..."
          ariaLabel="Search students"
          className="sm:max-w-xs"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter students by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-10 rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>

          <div className="inline-flex rounded-[10px] border border-border bg-background p-0.5">
            <button
              type="button"
              aria-label="Table view"
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              className={[
                'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                viewMode === 'table'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-heading',
              ].join(' ')}
            >
              <Table2 size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={[
                'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                viewMode === 'grid'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-heading',
              ].join(' ')}
            >
              <LayoutGrid size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading student roster..." />
        </div>
      ) : (
        <>
          {viewMode === 'table' ? (
            <StudentTable students={paginatedStudents} />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {paginatedStudents.map((student) => (
                <StudentCard key={student.id} student={student} />
              ))}
            </div>
          )}

          {filteredStudents.length > 0 && (
            <div className="edu-card px-5 py-4">
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={filteredStudents.length}
                pageSize={STUDENTS_PAGE_SIZE}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}