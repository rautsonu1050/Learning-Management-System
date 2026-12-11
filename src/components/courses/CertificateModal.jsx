import { useState } from 'react';
import { Check, Download, Printer, Share2 } from 'lucide-react';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import CertificateCanvas from '@/components/courses/CertificateCanvas';
import {
  buildCertificateNo,
  buildQrMatrix,
  buildVerifyUrl,
  computeGrade,
  downloadCertificatePng,
  printCertificatePdf,
} from '@/utils/certificateGenerator';

export default function CertificateModal({
  isOpen,
  onClose,
  course,
  studentName = 'Student',
  studentId = '',
  score = 100,
}) {
  const [copied, setCopied] = useState(false);

  if (!course) return null;

  const issuedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const certNo = buildCertificateNo(course.id, studentId);
  const instructorName = course.instructorName || 'Dr. Sarah Jenkins';
  const directorName = 'Alex Johnson';
  const courseDuration = course.duration || 'Self-Paced';
  const displayScore = `${Math.round(Number(score) || 100)}%`;
  const grade = computeGrade(score);
  const verifyUrl = buildVerifyUrl({
    certNo,
    studentName,
    courseTitle: course.title,
    instructorName,
    issuedDate,
    grade,
    displayScore,
  });
  const qrMatrix = buildQrMatrix(verifyUrl);
  const courseDescription =
    'with excellent performance and dedication, demonstrating a strong understanding of modern web development and the complete course curriculum.';

  const exportPayload = {
    courseTitle: course.title,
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
    qrMatrix,
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${course.title} — EduLearn Certificate`,
          text: `${studentName} completed ${course.title} on EduLearn (${certNo}).`,
          url: verifyUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    await navigator.clipboard?.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Course Completion Certificate"
      description="Download PNG, print/save as PDF, or share your verified certificate link."
      size="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="outline"
            leftIcon={copied ? <Check size={15} /> : <Share2 size={15} />}
            onClick={handleShare}
          >
            {copied ? 'Link Copied' : 'Share'}
          </Button>
          <Button
            variant="outline"
            leftIcon={<Printer size={15} />}
            onClick={() => printCertificatePdf(exportPayload)}
          >
            Print / Save PDF
          </Button>
          <Button
            variant="primary"
            leftIcon={<Download size={15} />}
            onClick={() => downloadCertificatePng(exportPayload)}
          >
            Download PNG
          </Button>
        </>
      }
    >
      <CertificateCanvas {...exportPayload} />
    </Modal>
  );
}