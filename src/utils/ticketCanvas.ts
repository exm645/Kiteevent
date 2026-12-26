import QRCode from 'qrcode';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { BookingRecord } from '../types/event';
import { encodeQrPayload, formatInr } from './bookingUtils';

export async function generateQrDataUrl(booking: Pick<BookingRecord, 'ticketId' | 'verificationToken'>): Promise<string> {
  return QRCode.toDataURL(encodeQrPayload(booking), {
    width: 320,
    margin: 2,
    color: {
      dark: '#101A3B',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  });
}

export async function downloadDigitalPassPng(booking: BookingRecord): Promise<void> {
  const width = 900;
  const height = 1180;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm ivory outer card
  ctx.fillStyle = '#FBF8F1';
  ctx.fillRect(0, 0, width, height);

  // Outer indigo frame
  ctx.strokeStyle = '#101A3B';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  // Header royal indigo block
  ctx.fillStyle = '#101A3B';
  ctx.fillRect(24, 24, width - 48, 250);

  // Subtle geometric diamond kite accent inside header
  ctx.save();
  ctx.translate(width - 135, 130);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
  ctx.fillRect(-48, -48, 96, 96);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3;
  ctx.strokeRect(-48, -48, 96, 96);
  ctx.restore();

  // Header copy
  ctx.fillStyle = '#F59E0B';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('OFFICIAL DIGITAL ENTRY PASS', 68, 92);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 46px system-ui, sans-serif';
  ctx.fillText(EVENT_CONFIG.eventName, 68, 156);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 24px system-ui, sans-serif';
  ctx.fillText(`${EVENT_CONFIG.dateDisplay}  ·  ${EVENT_CONFIG.gatesOpenTime} Onwards`, 68, 206);
  ctx.fillText(`${EVENT_CONFIG.venueName}, ${EVENT_CONFIG.venueCity}`, 68, 240);

  // Saffron accent strip
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(24, 274, width - 48, 10);

  // Ticket ID row
  ctx.fillStyle = '#64748B';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('TICKET ID', 68, 344);
  ctx.fillText('TOTAL PAID', 590, 344);

  ctx.fillStyle = '#101A3B';
  ctx.font = '700 34px ui-monospace, monospace';
  ctx.fillText(booking.ticketId, 68, 388);
  ctx.fillText(formatInr(booking.amountPaidInr), 590, 388);

  // Hairline divider
  ctx.strokeStyle = 'rgba(16, 26, 59, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(68, 422);
  ctx.lineTo(width - 68, 422);
  ctx.stroke();

  // Attendee & pass details
  const drawField = (label: string, value: string, x: number, y: number) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillText(label, x, y);
    ctx.fillStyle = '#101A3B';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText(value.slice(0, 34), x, y + 36);
  };

  const passSummary = booking.items.map((i) => `${i.tierName} ×${i.quantity}`).join(', ');
  drawField('PRIMARY ATTENDEE', booking.attendeeName, 68, 476);
  drawField('TOTAL GUESTS', `${booking.totalAttendees} Guest(s) · ${booking.totalTickets} Pass(es)`, 540, 476);
  drawField('PASS CATEGORY', passSummary, 68, 566);
  drawField('PAYMENT ID', booking.paymentId, 68, 656);
  drawField('REGISTERED MOBILE', `+91 ${booking.phone}`, 540, 656);

  // Dashed tear line
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = 'rgba(16, 26, 59, 0.25)';
  ctx.beginPath();
  ctx.moveTo(68, 728);
  ctx.lineTo(width - 68, 728);
  ctx.stroke();
  ctx.restore();

  // Generate & embed QR code
  const qrDataUrl = await generateQrDataUrl(booking);
  const qrImage = new Image();
  await new Promise<void>((resolve, reject) => {
    qrImage.onload = () => resolve();
    qrImage.onerror = () => reject(new Error('Failed to render QR code'));
    qrImage.src = qrDataUrl;
  });

  // White QR frame centered
  const qrSize = 270;
  const qrX = (width - qrSize) / 2;
  const qrY = 762;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);
  ctx.strokeStyle = 'rgba(16, 26, 59, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);
  ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#101A3B';
  ctx.font = '600 20px ui-monospace, monospace';
  ctx.fillText(booking.verificationToken, width / 2, 1084);

  ctx.fillStyle = '#475569';
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillText('Present this QR code with valid Govt ID at Gate A/B/C  ·  Chinese Manjha Strictly Banned', width / 2, 1122);

  const link = document.createElement('a');
  link.download = `${booking.ticketId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
