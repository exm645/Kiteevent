import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  ScanLine,
  XCircle,
} from 'lucide-react';
import { verifyAndCheckInTicket } from '../services/dataService';
import type { BookingRecord, CheckInResult } from '../types/event';
import { formatShortTimestamp } from '../utils/bookingUtils';

interface GateQrScannerProps {
  bookings: BookingRecord[];
  onCheckedIn: () => void;
}

const SCANNER_ELEMENT_ID = 'skyfest-gate-qr-reader';

export function GateQrScanner({ bookings, onCheckedIn }: GateQrScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);

  const stopCamera = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        instance.clear();
      } catch {
        // Ignore teardown errors when camera stream was already ended
      }
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  const processCode = async (rawCode: string) => {
    if (verifying) return;
    setVerifying(true);
    try {
      const outcome = await verifyAndCheckInTicket(rawCode);
      setResult(outcome);
      if (outcome.status === 'valid') {
        onCheckedIn();
      }
      setManualInput('');
    } finally {
      setVerifying(false);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setResult(null);
    try {
      const instance = new Html5Qrcode(SCANNER_ELEMENT_ID);
      scannerRef.current = instance;
      await instance.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
        },
        (decodedText) => {
          void stopCamera().then(() => processCode(decodedText));
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
      setCameraActive(true);
    } catch {
      scannerRef.current = null;
      setCameraActive(false);
      setCameraError(
        'Camera permission was denied or unavailable in this browser frame. Use the manual Ticket ID / token entry below.'
      );
    }
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    void processCode(manualInput);
  };

  const unusedSample = bookings.find((b) => !b.checkedIn);
  const usedSample = bookings.find((b) => b.checkedIn);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Camera Scanner Card */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#101A3B]/12 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#101A3B]">Camera QR Scanner</h2>
              <p className="text-xs text-[#101A3B]/65 mt-0.5">
                Point device camera at the guest&apos;s digital or printed QR code
              </p>
            </div>
            {cameraActive ? (
              <button
                type="button"
                onClick={() => void stopCamera()}
                className="min-h-[42px] px-4 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
              >
                <CameraOff className="w-4 h-4" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startCamera()}
                className="min-h-[42px] px-4 rounded-xl bg-[#101A3B] hover:bg-[#182654] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>Start Camera</span>
              </button>
            )}
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-[#101A3B] min-h-[260px] flex items-center justify-center">
            <div id={SCANNER_ELEMENT_ID} className="w-full" />
            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80 p-6 text-center pointer-events-none">
                <ScanLine className="w-12 h-12 text-[#F59E0B] mb-3" />
                <p className="font-medium text-sm">Camera standby</p>
                <p className="text-xs text-white/60 mt-1 max-w-xs">
                  Tap Start Camera to scan live QR codes, or enter a Ticket ID on the right.
                </p>
              </div>
            )}
          </div>

          {cameraError && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C] leading-relaxed">
              {cameraError}
            </p>
          )}
        </div>

        {/* Manual Ticket ID / Token Verification Fallback */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#101A3B]/12 p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#101A3B]">Manual Gate Verification</h2>
            <p className="text-xs text-[#101A3B]/65 mt-0.5">
              Enter a Ticket ID, verification token, or pasted QR payload string
            </p>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="gate-manual-code"
                className="block text-sm font-medium text-[#101A3B] mb-1.5"
              >
                Ticket ID or Verification Token
              </label>
              <input
                id="gate-manual-code"
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="e.g., SKYFEST-2027-A4K9"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/20 text-sm font-mono uppercase text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            <button
              type="submit"
              disabled={verifying || !manualInput.trim()}
              className="w-full min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
            >
              {verifying ? 'Checking...' : 'Verify & Check In Guest'}
            </button>
          </form>

          {/* Quick Reference Sample Codes for Fast Gate Testing */}
          <div className="pt-4 border-t border-[#101A3B]/10 space-y-2 text-xs text-[#101A3B]/70">
            <p className="font-semibold text-[#101A3B]">Quick test codes from current registry:</p>
            <div className="flex flex-wrap gap-2">
              {unusedSample && (
                <button
                  type="button"
                  onClick={() => setManualInput(unusedSample.ticketId)}
                  className="px-3 py-1.5 rounded-lg bg-[#0F766E]/10 hover:bg-[#0F766E]/20 text-[#0F766E] font-mono font-medium cursor-pointer"
                >
                  Unused: {unusedSample.ticketId}
                </button>
              )}
              {usedSample && (
                <button
                  type="button"
                  onClick={() => setManualInput(usedSample.ticketId)}
                  className="px-3 py-1.5 rounded-lg bg-[#B91C1C]/10 hover:bg-[#B91C1C]/20 text-[#B91C1C] font-mono font-medium cursor-pointer"
                >
                  Already Used: {usedSample.ticketId}
                </button>
              )}
              <button
                type="button"
                onClick={() => setManualInput('SKYFEST-2027-FAKE')}
                className="px-3 py-1.5 rounded-lg bg-[#101A3B]/8 hover:bg-[#101A3B]/15 text-[#101A3B] font-mono font-medium cursor-pointer"
              >
                Invalid: SKYFEST-2027-FAKE
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-SCREEN VALID / REJECTED RESULT OVERLAY */}
      {result && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={result.status === 'valid' ? 'Valid Ticket' : 'Ticket Rejected'}
          data-testid="gate-scan-result"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-white ${
            result.status === 'valid' ? 'bg-[#047857]' : 'bg-[#B91C1C]'
          }`}
        >
          <div className="max-w-lg w-full text-center space-y-5">
            {result.status === 'valid' ? (
              <CheckCircle2 className="w-24 h-24 mx-auto text-[#A7F3D0]" />
            ) : (
              <XCircle className="w-24 h-24 mx-auto text-[#FECACA]" />
            )}

            <div>
              <p className="text-sm font-semibold tracking-widest uppercase text-white/85">
                {result.status === 'valid'
                  ? 'Entry Approved'
                  : result.status === 'already_used'
                  ? 'Duplicate Scan Rejected'
                  : 'Invalid Ticket'}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 leading-tight">
                {result.status === 'valid'
                  ? 'VALID TICKET'
                  : result.status === 'already_used'
                  ? `Already Checked In at ${formatShortTimestamp(result.checkedInAt)}`
                  : 'INVALID TICKET'}
              </h2>
              <p className="text-base text-white/90 mt-2">{result.message}</p>
            </div>

            {result.booking && (
              <div className="rounded-2xl bg-black/20 border border-white/25 p-5 text-left space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-white/75">Ticket ID</span>
                  <span className="font-mono font-bold">{result.booking.ticketId}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-white/75">Attendee</span>
                  <span className="font-semibold">{result.booking.attendeeName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-white/75">Pass</span>
                  <span className="font-medium text-right">
                    {result.booking.items.map((i) => `${i.tierName} ×${i.quantity}`).join(', ')}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-white/75">Guests Admitted</span>
                  <span className="font-mono font-bold">{result.booking.totalAttendees} Guest(s)</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setResult(null)}
              className="w-full sm:w-auto min-h-[50px] px-10 rounded-xl bg-white text-[#101A3B] font-bold text-base shadow-lg cursor-pointer hover:bg-[#FBF8F1]"
            >
              Scan Next Ticket
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
