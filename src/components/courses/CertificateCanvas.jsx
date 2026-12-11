import { BookOpen, Calendar, PlayCircle, TrendingUp } from 'lucide-react';
import { CERT_FONTS, CERT_TEMPLATE_PATH } from '@/utils/certificateGenerator';

function GradCapSvg({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 48" className={className} fill="currentColor">
      <path d="M32 4 2 18l30 14 24-11.2V34h5V18L32 4Z" />
      <path d="M14 26v10c0 5 8.1 9 18 9s18-4 18-9V26l-18 8.4L14 26Z" />
    </svg>
  );
}

export default function CertificateCanvas({
  courseTitle,
  courseDescription,
  studentName,
  instructorName,
  directorName,
  courseDuration,
  displayScore,
  grade,
  issuedDate,
  certNo,
  verifyUrl,
  qrMatrix = [],
}) {
  const qrSize = qrMatrix.length || 1;

  return (
    <div className="overflow-x-auto">
      <div
        style={{ fontFamily: CERT_FONTS.ui }}
        className="relative aspect-[3/2] min-w-[740px] overflow-hidden bg-[#FFFEFC] px-12 py-7 text-[#11143A] shadow-sm"
      >
        {/* Nano Banana Extracted Curved Background Template */}
        <img
          src={CERT_TEMPLATE_PATH}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
        />

        {/* Text inside the extracted Gold Medal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[89.2%] top-[30.8%] z-10 -translate-x-1/2 -translate-y-1/2 text-center text-[#11143A]"
        >
          <p className="text-[11px] font-bold leading-tight">EduLearn</p>
          <p className="text-[8px] font-semibold leading-tight">Top Performer</p>
          <p className="mt-0.5 text-[8px] tracking-widest leading-none">★★★★★</p>
        </div>

        <div className="relative z-10 flex h-full flex-col justify-between">
          {/* Header */}
          <div className="flex items-center justify-between pl-14 pr-28">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5428D8] text-white shadow-sm">
                <GradCapSvg className="h-6 w-7" />
              </div>
              <div>
                <p className="text-[22px] font-bold leading-tight tracking-tight text-[#11143A]">
                  Edu<span className="text-[#5428D8]">Learn</span>
                </p>
                <p className="text-[11px] font-medium text-[#26304F]">
                  Learn &bull; Practice &bull; Grow
                </p>
              </div>
            </div>

            <div className="border-l-2 border-[#CBD5E1] pl-3 text-[12px] font-medium leading-relaxed text-[#26304F]">
              <p>
                Certificate No:{' '}
                <span className="font-semibold text-[#11143A]">{certNo}</span>
              </p>
              <p>
                Issued On:{' '}
                <span className="font-semibold text-[#11143A]">{issuedDate}</span>
              </p>
            </div>
          </div>

          {/* Center Body */}
          <div className="text-center">
            <h3
              style={{ fontFamily: CERT_FONTS.heading }}
              className="text-[52px] font-bold leading-none tracking-tight text-[#11143A]"
            >
              Certificate
            </h3>
            <div className="mt-1.5 flex items-center justify-center gap-3">
              <span className="h-[1.5px] w-16 bg-[#8B6AE8]" />
              <span
                style={{ fontFamily: CERT_FONTS.heading }}
                className="text-[17px] font-semibold tracking-[6px] text-[#5428D8]"
              >
                OF COMPLETION
              </span>
              <span className="h-[1.5px] w-16 bg-[#8B6AE8]" />
            </div>

            <p
              style={{ fontFamily: CERT_FONTS.heading }}
              className="mt-2.5 text-[14px] font-normal text-[#26304F]"
            >
              This is to certify that
            </p>
            <p
              style={{ fontFamily: CERT_FONTS.script }}
              className="mt-0.5 text-[44px] font-normal leading-tight text-[#11143A]"
            >
              {studentName}
            </p>

            <div className="mx-auto my-1.5 flex max-w-md items-center justify-center gap-2">
              <span className="h-[1.5px] flex-1 bg-[#D6A83F]" />
              <span aria-hidden="true" className="text-sm text-[#D6A83F]">
                ★
              </span>
              <span className="h-[1.5px] flex-1 bg-[#D6A83F]" />
            </div>

            <p
              style={{ fontFamily: CERT_FONTS.heading }}
              className="text-[14px] font-normal text-[#26304F]"
            >
              has successfully completed the course
            </p>
            <p
              style={{ fontFamily: CERT_FONTS.heading }}
              className="mt-0.5 text-[24px] font-bold leading-snug text-[#5428D8]"
            >
              {courseTitle}
            </p>
            <p
              style={{ fontFamily: CERT_FONTS.heading }}
              className="mx-auto mt-1 max-w-xl text-[13px] font-normal leading-relaxed text-[#26304F]"
            >
              {courseDescription}
            </p>

            <div className="mx-auto mt-3.5 grid max-w-2xl grid-cols-4 gap-3 rounded-full bg-[#F0EBFF] px-6 py-2.5 text-left">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5428D8] text-white">
                  <PlayCircle size={14} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-[#26304F]">
                    Course Duration
                  </p>
                  <p className="truncate text-[13px] font-bold text-[#11143A]">
                    {courseDuration}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5428D8] text-white">
                  <TrendingUp size={14} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-[#26304F]">Score</p>
                  <p className="text-[13px] font-bold text-[#11143A]">{displayScore}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5428D8] text-white">
                  <BookOpen size={14} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-[#26304F]">Grade</p>
                  <p className="text-[13px] font-bold text-[#11143A]">{grade}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5428D8] text-white">
                  <Calendar size={14} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-[#26304F]">
                    Completed On
                  </p>
                  <p className="truncate text-[13px] font-bold text-[#11143A]">
                    {issuedDate}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Signatures & QR */}
          <div className="flex items-end justify-between gap-4 pl-14 pr-2">
            <div className="w-40 text-center">
              <p
                style={{ fontFamily: CERT_FONTS.script }}
                className="text-[22px] font-normal leading-none text-[#11143A]"
              >
                {instructorName}
              </p>
              <div className="mt-1 border-t border-[#8B6AE8] pt-1">
                <p
                  style={{ fontFamily: CERT_FONTS.heading }}
                  className="text-[14px] font-bold text-[#11143A]"
                >
                  {instructorName}
                </p>
                <p className="text-[11px] font-normal text-[#26304F]">
                  Course Instructor
                </p>
              </div>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <span className="h-[1px] w-6 bg-[#D6A83F]" />
                <p
                  style={{ fontFamily: CERT_FONTS.heading }}
                  className="text-[13px] font-semibold italic text-[#11143A]"
                >
                  &ldquo;Keep Learning, Keep Growing&rdquo;
                </p>
                <span className="h-[1px] w-6 bg-[#D6A83F]" />
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-[#5428D8]">
                &mdash; EduLearn LMS &mdash;
              </p>
            </div>

            <div className="w-40 text-center">
              <p
                style={{ fontFamily: CERT_FONTS.script }}
                className="text-[22px] font-normal leading-none text-[#11143A]"
              >
                {directorName}
              </p>
              <div className="mt-1 border-t border-[#8B6AE8] pt-1">
                <p
                  style={{ fontFamily: CERT_FONTS.heading }}
                  className="text-[14px] font-bold text-[#11143A]"
                >
                  {directorName}
                </p>
                <p className="text-[11px] font-normal text-[#26304F]">
                  Program Director
                </p>
              </div>
            </div>

            <a
              href={verifyUrl}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center"
              title="Open verification link"
            >
              <svg
                aria-label="Certificate verification QR code"
                viewBox={`0 0 ${qrSize} ${qrSize}`}
                shapeRendering="crispEdges"
                className="h-14 w-14 rounded border border-[#E2E8F0] bg-white p-1.5"
              >
                {qrMatrix.map((row, r) =>
                  row.map((on, c) =>
                    on ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c}
                        y={r}
                        width="1"
                        height="1"
                        fill="#11143A"
                      />
                    ) : null
                  )
                )}
              </svg>
              <span className="mt-0.5 text-[10px] font-medium text-[#5428D8]">
                Verify Certificate
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}