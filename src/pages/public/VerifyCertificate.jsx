import { Link, useSearchParams } from 'react-router-dom';
import { Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import Button from '@/components/common/Button';

export default function VerifyCertificate() {
  const [params] = useSearchParams();
  const cert = params.get('cert');
  const name = params.get('name');
  const course = params.get('course');
  const instructor = params.get('instructor');
  const date = params.get('date');
  const grade = params.get('grade');
  const score = params.get('score');

  const isValid = Boolean(cert && name && course);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
      <section className="edu-card w-full max-w-lg space-y-6 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EBFF] text-[#5428D8]">
          {isValid ? <ShieldCheck size={28} /> : <Award size={28} />}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#5428D8]">
            EduLearn LMS Verification
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#11143A]">
            {isValid ? 'Certificate Verified' : 'Invalid Verification Link'}
          </h1>
        </div>

        {isValid ? (
          <div className="space-y-3 rounded-[12px] border border-[#BBF7D0] bg-[#F0FDF4] p-5 text-left text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#15803D]">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>Authentic EduLearn Completion Record</span>
            </div>
            <dl className="grid grid-cols-1 gap-2 pt-2 text-xs text-[#26304F]">
              <div>
                <dt className="text-[#64748B]">Certificate No</dt>
                <dd className="font-mono font-bold text-[#11143A]">{cert}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Student Name</dt>
                <dd className="font-semibold text-[#11143A]">{name}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Course</dt>
                <dd className="font-semibold text-[#5428D8]">{course}</dd>
              </div>
              {instructor && (
                <div>
                  <dt className="text-[#64748B]">Instructor</dt>
                  <dd className="font-semibold text-[#11143A]">{instructor}</dd>
                </div>
              )}
              <div className="flex gap-6 pt-1">
                {score && (
                  <div>
                    <dt className="text-[#64748B]">Score</dt>
                    <dd className="font-bold text-[#11143A]">{score}</dd>
                  </div>
                )}
                {grade && (
                  <div>
                    <dt className="text-[#64748B]">Grade</dt>
                    <dd className="font-bold text-[#11143A]">{grade}</dd>
                  </div>
                )}
                {date && (
                  <div>
                    <dt className="text-[#64748B]">Issued On</dt>
                    <dd className="font-bold text-[#11143A]">{date}</dd>
                  </div>
                )}
              </div>
            </dl>
          </div>
        ) : (
          <p className="text-sm text-[#64748B]">
            This QR link is missing required certificate parameters.
          </p>
        )}

        <Link to="/" className="inline-block">
          <Button variant="primary">Back to EduLearn</Button>
        </Link>
      </section>
    </main>
  );
}