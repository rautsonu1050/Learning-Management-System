import QRCode from 'qrcode';

export const CERT_COLORS = Object.freeze({
  purple: '#5428D8',
  navy: '#11143A',
  gold: '#D6A83F',
  ivory: '#FFFEFC',
  lavender: '#F0EBFF',
  secondaryPurple: '#8B6AE8',
  goldLight: '#F5E6B8',
  body: '#26304F',
});

export const CERT_FONTS = Object.freeze({
  heading: '"Playfair Display", Georgia, serif',
  script: '"Great Vibes", "Brush Script MT", cursive',
  ui: '"Plus Jakarta Sans", system-ui, sans-serif',
});

export const CERT_TEMPLATE_PATH = '/images/certificate-template.jpg';

function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildCertificateNo(courseId = '', studentId = '') {
  const year = new Date().getFullYear();
  const seed = `${courseId}${studentId}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  return `ELMS-${year}-${String(hash).padStart(4, '0')}`;
}

export function computeGrade(score) {
  const num = Number(score);
  if (num >= 95) return 'A+';
  if (num >= 90) return 'A';
  if (num >= 80) return 'B+';
  if (num >= 70) return 'B';
  return 'Pass';
}

export function buildVerifyUrl({
  certNo,
  studentName,
  courseTitle,
  instructorName,
  issuedDate,
  grade,
  displayScore,
}) {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://edulearn.app';
  const params = new URLSearchParams({
    cert: certNo,
    name: studentName,
    course: courseTitle,
    instructor: instructorName,
    date: issuedDate,
    grade,
    score: displayScore,
  });
  return `${origin}/verify?${params.toString()}`;
}

export function buildQrMatrix(text = 'https://edulearn.app') {
  try {
    const qr = QRCode.create(String(text), { errorCorrectionLevel: 'M' });
    const { size, data } = qr.modules;
    const grid = [];
    for (let r = 0; r < size; r += 1) {
      const row = [];
      for (let c = 0; c < size; c += 1) {
        row.push(Boolean(data[r * size + c]));
      }
      grid.push(row);
    }
    return grid;
  } catch {
    return [[true]];
  }
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currentY);
  return currentY;
}

function drawStar(ctx, cx, cy, outerR, innerR, points = 5, fill = CERT_COLORS.gold) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawGradCap(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(34, -3);
  ctx.lineTo(0, 12);
  ctx.lineTo(-34, -3);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-18, 7);
  ctx.lineTo(0, 15);
  ctx.lineTo(18, 7);
  ctx.lineTo(18, 20);
  ctx.quadraticCurveTo(0, 27, -18, 20);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(28, 19);
  ctx.stroke();
  ctx.restore();
}

export async function downloadCertificatePng({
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
  qrMatrix,
}) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1800;
  const H = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Draw Nano Banana extracted background template
  const bgImg = await loadImage(CERT_TEMPLATE_PATH);
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, W, H);
  } else {
    ctx.fillStyle = CERT_COLORS.ivory;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = CERT_COLORS.gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);
  }

  // Header (Upper-Left Brand + Upper-Right Metadata)
  ctx.fillStyle = CERT_COLORS.purple;
  ctx.beginPath();
  ctx.roundRect(215, 84, 86, 86, 18);
  ctx.fill();
  drawGradCap(ctx, 258, 126, 0.9, '#FFFFFF');

  ctx.textAlign = 'left';
  ctx.fillStyle = CERT_COLORS.navy;
  ctx.font = `700 46px ${CERT_FONTS.ui}`;
  ctx.fillText('Edu', 320, 126);
  const eduW = ctx.measureText('Edu').width;
  ctx.fillStyle = CERT_COLORS.purple;
  ctx.fillText('Learn', 320 + eduW, 126);
  ctx.fillStyle = CERT_COLORS.body;
  ctx.font = `500 21px ${CERT_FONTS.ui}`;
  ctx.fillText('Learn  •  Practice  •  Grow', 322, 158);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1140, 86);
  ctx.lineTo(1140, 154);
  ctx.stroke();

  ctx.fillStyle = CERT_COLORS.body;
  ctx.font = `500 21px ${CERT_FONTS.ui}`;
  ctx.fillText(`Certificate No: ${certNo}`, 1164, 114);
  ctx.fillText(`Issued On: ${issuedDate}`, 1164, 146);

  // Medal Center Label (inside extracted gold laurel wreath)
  ctx.textAlign = 'center';
  ctx.fillStyle = CERT_COLORS.navy;
  ctx.font = `700 23px ${CERT_FONTS.ui}`;
  ctx.fillText('EduLearn', 1606, 342);
  ctx.font = `600 16px ${CERT_FONTS.ui}`;
  ctx.fillText('Top Performer', 1606, 368);
  for (let s = -2; s <= 2; s += 1) {
    drawStar(ctx, 1606 + s * 15, 392, 5.5, 2.5, 5, CERT_COLORS.navy);
  }

  // Main Certificate Text
  ctx.fillStyle = CERT_COLORS.navy;
  ctx.font = `700 114px ${CERT_FONTS.heading}`;
  ctx.fillText('Certificate', W / 2, 304);

  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = '9px';
  ctx.fillStyle = CERT_COLORS.purple;
  ctx.font = `600 34px ${CERT_FONTS.heading}`;
  ctx.fillText('OF COMPLETION', W / 2, 360);
  ctx.restore();

  ctx.strokeStyle = CERT_COLORS.secondaryPurple;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(430, 349);
  ctx.lineTo(615, 349);
  ctx.moveTo(1185, 349);
  ctx.lineTo(1370, 349);
  ctx.stroke();

  ctx.fillStyle = CERT_COLORS.body;
  ctx.font = `400 27px ${CERT_FONTS.heading}`;
  ctx.fillText('This is to certify that', W / 2, 428);

  ctx.fillStyle = CERT_COLORS.navy;
  ctx.font = `400 96px ${CERT_FONTS.script}`;
  ctx.fillText(studentName, W / 2, 526);

  // Gold Star Divider
  ctx.strokeStyle = CERT_COLORS.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(485, 564);
  ctx.lineTo(870, 564);
  ctx.moveTo(930, 564);
  ctx.lineTo(1315, 564);
  ctx.stroke();
  drawStar(ctx, W / 2, 564, 16, 7, 5, CERT_COLORS.gold);

  ctx.fillStyle = CERT_COLORS.body;
  ctx.font = `400 27px ${CERT_FONTS.heading}`;
  ctx.fillText('has successfully completed the course', W / 2, 622);

  ctx.fillStyle = CERT_COLORS.purple;
  ctx.font = `700 51px ${CERT_FONTS.heading}`;
  const titleEndY = drawWrappedText(ctx, courseTitle, W / 2, 688, 1180, 58);

  ctx.fillStyle = CERT_COLORS.body;
  ctx.font = `400 27px ${CERT_FONTS.heading}`;
  drawWrappedText(ctx, courseDescription, W / 2, titleEndY + 46, 1140, 38);

  // Lavender Pill
  const pillY = 828;
  ctx.fillStyle = CERT_COLORS.lavender;
  ctx.beginPath();
  ctx.roundRect(245, pillY, 1310, 98, 49);
  ctx.fill();

  const stats = [
    { label: 'Course Duration', val: courseDuration, x: 385 },
    { label: 'Score', val: displayScore, x: 705 },
    { label: 'Grade', val: grade, x: 995 },
    { label: 'Completed On', val: issuedDate, x: 1300 },
  ];
  stats.forEach((item) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = CERT_COLORS.purple;
    ctx.beginPath();
    ctx.arc(item.x - 42, pillY + 49, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(item.x - 42, pillY + 49, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CERT_COLORS.body;
    ctx.font = `500 20px ${CERT_FONTS.ui}`;
    ctx.fillText(item.label, item.x - 8, pillY + 41);
    ctx.fillStyle = CERT_COLORS.navy;
    ctx.font = `700 22px ${CERT_FONTS.ui}`;
    ctx.fillText(item.val, item.x - 8, pillY + 72);
  });

  // Signatures & Motto
  ctx.strokeStyle = CERT_COLORS.secondaryPurple;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(295, 1055);
  ctx.lineTo(545, 1055);
  ctx.moveTo(1255, 1055);
  ctx.lineTo(1505, 1055);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = CERT_COLORS.navy;
  ctx.font = `400 44px ${CERT_FONTS.script}`;
  ctx.fillText(instructorName, 420, 1038);
  ctx.fillText(directorName, 1380, 1038);

  ctx.fillStyle = CERT_COLORS.navy;
  ctx.font = `700 24px ${CERT_FONTS.heading}`;
  ctx.fillText(instructorName, 420, 1088);
  ctx.fillText(directorName, 1380, 1088);

  ctx.fillStyle = CERT_COLORS.body;
  ctx.font = `400 20px ${CERT_FONTS.ui}`;
  ctx.fillText('Course Instructor', 420, 1118);
  ctx.fillText('Program Director', 1380, 1118);

  ctx.strokeStyle = CERT_COLORS.gold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(645, 1042);
  ctx.lineTo(710, 1042);
  ctx.moveTo(1090, 1042);
  ctx.lineTo(1155, 1042);
  ctx.stroke();

  ctx.fillStyle = CERT_COLORS.navy;
  ctx.font = `italic 600 26px ${CERT_FONTS.heading}`;
  ctx.fillText('"Keep Learning, Keep Growing"', W / 2, 1050);
  ctx.fillStyle = CERT_COLORS.purple;
  ctx.font = `500 20px ${CERT_FONTS.ui}`;
  ctx.fillText('— EduLearn LMS —', W / 2, 1086);

  // Scannable QR Code
  const qrBoxSize = 136;
  const qrX = 1568;
  const qrY = 982;
  const qrCount = qrMatrix.length || 1;
  const cell = qrBoxSize / qrCount;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrX - 12, qrY - 12, qrBoxSize + 24, qrBoxSize + 24);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.strokeRect(qrX - 12, qrY - 12, qrBoxSize + 24, qrBoxSize + 24);
  ctx.fillStyle = CERT_COLORS.navy;
  qrMatrix.forEach((row, r) => {
    row.forEach((on, c) => {
      if (on) {
        ctx.fillRect(qrX + c * cell, qrY + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    });
  });
  ctx.fillStyle = CERT_COLORS.purple;
  ctx.font = `500 18px ${CERT_FONTS.ui}`;
  ctx.fillText('Verify Certificate', qrX + qrBoxSize / 2, qrY + qrBoxSize + 34);

  const safeFile = String(courseTitle || 'course')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const link = document.createElement('a');
  link.download = `${safeFile}-certificate.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function printCertificatePdf({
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
  qrMatrix,
}) {
  const printWin = window.open('', '_blank', 'width=1140,height=780');
  if (!printWin) return;

  const bgUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${CERT_TEMPLATE_PATH}`
      : CERT_TEMPLATE_PATH;
  const qrSize = qrMatrix.length || 1;
  const qrRects = qrMatrix
    .flatMap((row, r) =>
      row.map((on, c) =>
        on ? `<rect x="${c}" y="${r}" width="1" height="1" fill="#11143A"/>` : ''
      )
    )
    .join('');

  printWin.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${escapeHtml(courseTitle)} - Certificate</title>
        <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/>
        <style>
          @page { size: landscape; margin: 8mm; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body { margin: 0; padding: 12px; background: #fff; font-family: "Plus Jakarta Sans", system-ui, sans-serif; color: #11143A; }
          .cert { position: relative; overflow: hidden; width: 1080px; height: 720px; margin: 0 auto; background: #FFFEFC url('${bgUrl}') center / 100% 100% no-repeat; padding: 42px 58px 34px; display: flex; flex-direction: column; justify-content: space-between; }
          .top { position: relative; display: flex; justify-content: space-between; align-items: center; padding-left: 72px; padding-right: 140px; }
          .brand { display: flex; align-items: center; gap: 12px; }
          .badge { width: 48px; height: 48px; border-radius: 10px; background: #5428D8; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 22px; }
          .bname { font-size: 24px; font-weight: 700; }
          .bname span { color: #5428D8; }
          .tag { font-size: 12px; color: #26304F; font-weight: 500; }
          .meta { border-left: 2px solid #CBD5E1; padding-left: 14px; font-size: 14px; font-weight: 500; color: #26304F; line-height: 1.55; }
          .medal-label { position: absolute; left: 89.2%; top: 30.8%; transform: translate(-50%, -50%); text-align: center; color: #11143A; pointer-events: none; }
          .medal-label strong { display: block; font-size: 12px; font-weight: 700; line-height: 1.1; }
          .medal-label span { display: block; font-size: 9px; font-weight: 600; }
          .medal-label small { display: block; font-size: 9px; letter-spacing: 2px; margin-top: 1px; }
          .center { position: relative; text-align: center; }
          h1 { font-family: "Playfair Display", Georgia, serif; font-size: 68px; font-weight: 700; color: #11143A; line-height: 1.05; margin: 0; }
          .sub { font-family: "Playfair Display", Georgia, serif; color: #5428D8; letter-spacing: 6px; font-size: 22px; font-weight: 600; margin: 4px 0 12px; }
          .lead { font-family: "Playfair Display", Georgia, serif; font-size: 17px; font-weight: 400; color: #26304F; }
          .name { font-family: "Great Vibes", cursive; font-size: 58px; font-weight: 400; color: #11143A; line-height: 1.15; margin: 2px 0; }
          .divider { width: 62%; margin: 6px auto 10px; border-top: 2px solid #D6A83F; }
          .course { font-family: "Playfair Display", Georgia, serif; font-size: 32px; font-weight: 700; color: #5428D8; margin: 4px 0; }
          .desc { font-family: "Playfair Display", Georgia, serif; font-size: 16px; font-weight: 400; color: #26304F; max-width: 650px; margin: 4px auto 14px; line-height: 1.5; }
          .pill { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; background: #F0EBFF; border-radius: 999px; padding: 12px 26px; margin: 0 auto; max-width: 800px; text-align: left; }
          .pill small { display: block; font-size: 12px; font-weight: 500; color: #26304F; }
          .pill strong { font-size: 14px; font-weight: 700; color: #11143A; }
          .bottom { position: relative; display: flex; justify-content: space-between; align-items: flex-end; padding-left: 72px; }
          .sig { text-align: center; width: 175px; }
          .sig-script { font-family: "Great Vibes", cursive; font-size: 26px; font-weight: 400; color: #11143A; line-height: 1; margin-bottom: 2px; }
          .sig-line { border-top: 1.5px solid #8B6AE8; padding-top: 5px; }
          .sig strong { display: block; font-family: "Playfair Display", Georgia, serif; font-size: 16px; font-weight: 700; color: #11143A; }
          .sig span { font-size: 13px; font-weight: 400; color: #26304F; }
          .motto { text-align: center; font-family: "Playfair Display", Georgia, serif; }
          .motto em { font-size: 16px; font-weight: 600; display: block; color: #11143A; }
          .motto span { font-size: 13px; color: #5428D8; font-family: "Plus Jakarta Sans", sans-serif; font-weight: 500; }
          .qr { text-align: center; font-size: 12px; color: #5428D8; font-weight: 500; }
          .qr svg { background: #fff; padding: 4px; border: 1px solid #e2e8f0; }
        </style>
      </head>
      <body>
        <div class="cert">
          <div class="medal-label"><strong>EduLearn</strong><span>Top Performer</span><small>★★★★★</small></div>
          <div class="top">
            <div class="brand">
              <div class="badge">E</div>
              <div><div class="bname">Edu<span>Learn</span></div><div class="tag">Learn • Practice • Grow</div></div>
            </div>
            <div class="meta">
              <div><strong>Certificate No:</strong> ${escapeHtml(certNo)}</div>
              <div><strong>Issued On:</strong> ${escapeHtml(issuedDate)}</div>
            </div>
          </div>
          <div class="center">
            <h1>Certificate</h1>
            <div class="sub">OF COMPLETION</div>
            <div class="lead">This is to certify that</div>
            <div class="name">${escapeHtml(studentName)}</div>
            <div class="divider"></div>
            <div class="lead">has successfully completed the course</div>
            <div class="course">${escapeHtml(courseTitle)}</div>
            <p class="desc">${escapeHtml(courseDescription)}</p>
            <div class="pill">
              <div><small>Course Duration</small><strong>${escapeHtml(courseDuration)}</strong></div>
              <div><small>Score</small><strong>${escapeHtml(displayScore)}</strong></div>
              <div><small>Grade</small><strong>${escapeHtml(grade)}</strong></div>
              <div><small>Completed On</small><strong>${escapeHtml(issuedDate)}</strong></div>
            </div>
          </div>
          <div class="bottom">
            <div class="sig"><div class="sig-script">${escapeHtml(instructorName)}</div><div class="sig-line"><strong>${escapeHtml(instructorName)}</strong><span>Course Instructor</span></div></div>
            <div class="motto"><em>"Keep Learning, Keep Growing"</em><span>— EduLearn LMS —</span></div>
            <div class="sig"><div class="sig-script">${escapeHtml(directorName)}</div><div class="sig-line"><strong>${escapeHtml(directorName)}</strong><span>Program Director</span></div></div>
            <div class="qr"><svg width="72" height="72" viewBox="0 0 ${qrSize} ${qrSize}" shape-rendering="crispEdges">${qrRects}</svg><div>Verify Certificate</div></div>
          </div>
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
    </html>
  `);
  printWin.document.close();
}