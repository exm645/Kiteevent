import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  QrCode,
  Search,
} from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import {
  authenticateAdmin,
  fetchBookings,
  fetchQueries,
  fetchTicketTiers,
  isAdminAuthenticated,
  isLiveBackendConfigured,
  setBookingCheckInStatus,
  signOutAdmin,
  toggleQueryResolved,
} from '../services/dataService';
import type {
  BookingRecord,
  ContactQuery,
  QueryCategory,
  TicketTier,
} from '../types/event';
import {
  buildBookingsCsv,
  buildWhatsAppUrl,
  formatInr,
  formatShortTimestamp,
} from '../utils/bookingUtils';
import { GateQrScanner } from '../components/GateQrScanner';

interface AdminPageProps {
  onBackHome: () => void;
  onDataChanged: () => void;
}

type AdminTab = 'dashboard' | 'scanner' | 'queries';

export function AdminPage({ onBackHome, onDataChanged }: AdminPageProps) {
  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthenticated());
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  const [tiers, setTiers] = useState<TicketTier[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [queries, setQueries] = useState<ContactQuery[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [queryFilter, setQueryFilter] = useState<'All' | QueryCategory>('All');
  const [loading, setLoading] = useState(false);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [t, b, q] = await Promise.all([
        fetchTicketTiers(),
        fetchBookings(),
        fetchQueries(),
      ]);
      setTiers(t);
      setBookings(b);
      setQueries(q);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      void loadAllData();
    }
  }, [authed, loadAllData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const ok = await authenticateAdmin(
      isLiveBackendConfigured ? { email, password } : { pin }
    );
    if (!ok) {
      setAuthError(
        isLiveBackendConfigured
          ? 'Invalid admin email or password.'
          : `Incorrect PIN. Use demo PIN ${EVENT_CONFIG.demoAdminPin} to unlock preview console.`
      );
      return;
    }
    setAuthed(true);
    setPin('');
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setAuthed(false);
  };

  const handleToggleCheckIn = async (booking: BookingRecord) => {
    await setBookingCheckInStatus(booking.id, !booking.checkedIn);
    await loadAllData();
    onDataChanged();
  };

  const handleExportCsv = () => {
    const csv = buildBookingsCsv(bookings);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skyfest-2027-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleQuery = async (query: ContactQuery) => {
    const updated = await toggleQueryResolved(query.id, !query.resolved);
    setQueries(updated);
  };

  // KPI Metrics
  const totalTicketsSold = bookings.reduce((sum, b) => sum + b.totalTickets, 0);
  const totalRevenueInr = bookings.reduce((sum, b) => sum + b.amountPaidInr, 0);
  const checkedInCount = bookings.filter((b) => b.checkedIn).length;
  const unresolvedQueriesCount = queries.filter((q) => !q.resolved).length;

  const filteredBookings = bookings.filter((b) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      b.ticketId.toLowerCase().includes(q) ||
      b.attendeeName.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.phone.includes(q) ||
      b.paymentId.toLowerCase().includes(q)
    );
  });

  const filteredQueries =
    queryFilter === 'All'
      ? queries
      : queries.filter((q) => q.category === queryFilter);

  if (!authed) {
    return (
      <main className="min-h-[80vh] bg-[#FBF8F1] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#101A3B]/15 p-6 sm:p-8 space-y-6 shadow-sm">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm text-[#101A3B]/70 hover:text-[#101A3B] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Event</span>
          </button>

          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-xl bg-[#101A3B] text-[#F59E0B] flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-[#101A3B]">
              Organizer &amp; Gate Console
            </h1>
            <p className="text-sm text-[#101A3B]/68">
              {isLiveBackendConfigured
                ? 'Sign in with your Supabase administrator account.'
                : `Enter Demo PIN ${EVENT_CONFIG.demoAdminPin} to access bookings, gate QR scanner, and queries.`}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {isLiveBackendConfigured ? (
              <>
                <div>
                  <label htmlFor="admin-email" className="block text-sm font-medium text-[#101A3B] mb-1">
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/20 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="block text-sm font-medium text-[#101A3B] mb-1">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/20 text-sm"
                  />
                </div>
              </>
            ) : (
              <div>
                <label htmlFor="admin-pin" className="block text-sm font-medium text-[#101A3B] mb-1.5">
                  Admin PIN
                </label>
                <input
                  id="admin-pin"
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter 4-digit PIN (2027)"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/20 text-base font-mono tracking-widest text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#101A3B] hover:bg-[#182654] text-white font-semibold text-sm cursor-pointer"
            >
              Unlock Console
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[85vh] bg-[#FBF8F1] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Console Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#101A3B]/12">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#101A3B]/65 hover:text-[#101A3B] mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Site</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#101A3B]">
              {EVENT_CONFIG.shortName} Operations Console
            </h1>
            <p className="text-xs text-[#101A3B]/60 mt-0.5">
              {isLiveBackendConfigured ? 'Supabase Live Database' : 'Demo Preview Mode · Local Browser Persistence'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="self-start sm:self-center min-h-[40px] px-4 rounded-xl border border-[#101A3B]/18 bg-white hover:bg-[#F2ECDE] text-sm font-medium text-[#101A3B] inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock Console</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[#101A3B] text-white'
                : 'bg-white border border-[#101A3B]/12 text-[#101A3B]/75 hover:bg-[#F2ECDE]'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Live Dashboard</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scanner'}
            onClick={() => setActiveTab('scanner')}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'scanner'
                ? 'bg-[#EA580C] text-white'
                : 'bg-white border border-[#101A3B]/12 text-[#101A3B]/75 hover:bg-[#F2ECDE]'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Gate QR Scanner</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'queries'}
            onClick={() => setActiveTab('queries')}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'queries'
                ? 'bg-[#101A3B] text-white'
                : 'bg-white border border-[#101A3B]/12 text-[#101A3B]/75 hover:bg-[#F2ECDE]'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Queries Inbox ({unresolvedQueriesCount})</span>
          </button>
        </div>

        {/* TAB 1: Live Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#101A3B]/12 p-5">
                <p className="text-xs font-medium text-[#101A3B]/60">Total Passes Booked</p>
                <p className="font-mono tabular-nums text-3xl font-bold text-[#101A3B] mt-1">
                  {totalTicketsSold}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#101A3B]/12 p-5">
                <p className="text-xs font-medium text-[#101A3B]/60">Gross Booking Revenue</p>
                <p className="font-mono tabular-nums text-3xl font-bold text-[#0F766E] mt-1">
                  {formatInr(totalRevenueInr)}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#101A3B]/12 p-5">
                <p className="text-xs font-medium text-[#101A3B]/60">Checked-In Orders</p>
                <p className="font-mono tabular-nums text-3xl font-bold text-[#EA580C] mt-1">
                  {checkedInCount} / {bookings.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#101A3B]/12 p-5">
                <p className="text-xs font-medium text-[#101A3B]/60">Unresolved Queries</p>
                <p className="font-mono tabular-nums text-3xl font-bold text-[#101A3B] mt-1">
                  {unresolvedQueriesCount}
                </p>
              </div>
            </div>

            {/* Tier-wise Sales Progress */}
            <div className="bg-white rounded-2xl border border-[#101A3B]/12 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-[#101A3B] mb-4">
                Tier-Wise Inventory &amp; Sales
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {tiers.map((tier) => {
                  const pct = Math.min(100, Math.round((tier.soldCount / tier.maxCapacity) * 100));
                  return (
                    <div key={tier.id} className="space-y-2">
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-semibold text-[#101A3B]">{tier.name}</span>
                        <span className="font-mono tabular-nums text-xs text-[#101A3B]/70">
                          {tier.soldCount} / {tier.maxCapacity} sold ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#101A3B]/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Searchable Bookings Table */}
            <div className="bg-white rounded-2xl border border-[#101A3B]/12 overflow-hidden">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#101A3B]/10">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#101A3B]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search Ticket ID, attendee, email, or phone..."
                    className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl bg-[#FBF8F1] border border-[#101A3B]/15 text-sm text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="min-h-[42px] px-4 rounded-xl bg-[#101A3B] hover:bg-[#182654] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Bookings CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[780px]">
                  <thead className="bg-[#F2ECDE] text-xs font-semibold text-[#101A3B]/75">
                    <tr>
                      <th className="py-3 px-4">Ticket ID</th>
                      <th className="py-3 px-4">Attendee</th>
                      <th className="py-3 px-4">Passes</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4">Check-In Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#101A3B]/8">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#101A3B]/60">
                          Loading bookings...
                        </td>
                      </tr>
                    ) : filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#101A3B]/60">
                          No matching bookings found.
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-[#FBF8F1]/60">
                          <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-[#101A3B]">
                            {booking.ticketId}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#101A3B]">{booking.attendeeName}</p>
                            <p className="text-xs text-[#101A3B]/60">
                              {booking.email} · {booking.phone}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-[#101A3B]">
                              {booking.items.map((i) => `${i.tierName} ×${i.quantity}`).join(', ')}
                            </p>
                            <p className="text-xs text-[#101A3B]/60">
                              {booking.totalAttendees} Guest(s) · {booking.paymentMethod}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#101A3B]">
                            {formatInr(booking.amountPaidInr)}
                          </td>
                          <td className="py-3.5 px-4">
                            {booking.checkedIn ? (
                              <div>
                                <p className="font-semibold text-[#0F766E]">Checked In</p>
                                <p className="text-xs text-[#101A3B]/55">
                                  {formatShortTimestamp(booking.checkedInAt)}
                                </p>
                              </div>
                            ) : (
                              <span className="text-[#101A3B]/65 font-medium">Not Checked In</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => void handleToggleCheckIn(booking)}
                              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                booking.checkedIn
                                  ? 'border border-[#101A3B]/20 text-[#101A3B] hover:bg-[#F2ECDE]'
                                  : 'bg-[#0F766E] hover:bg-[#0D625B] text-white'
                              }`}
                            >
                              {booking.checkedIn ? 'Undo Check-In' : 'Check In'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Gate QR Scanner */}
        {activeTab === 'scanner' && (
          <GateQrScanner
            bookings={bookings}
            onCheckedIn={() => {
              void loadAllData();
              onDataChanged();
            }}
          />
        )}

        {/* TAB 3: Queries Inbox */}
        {activeTab === 'queries' && (
          <div className="space-y-5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  'All',
                  'Ticket Issue',
                  'Bulk/Group Booking',
                  'Food Stall / Sponsorship',
                  'General',
                ] as Array<'All' | QueryCategory>
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQueryFilter(cat)}
                  className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    queryFilter === cat
                      ? 'bg-[#101A3B] text-white'
                      : 'bg-white border border-[#101A3B]/12 text-[#101A3B]/75 hover:bg-[#F2ECDE]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredQueries.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#101A3B]/12 p-10 text-center text-[#101A3B]/60">
                No queries in this category yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredQueries.map((query) => (
                  <article
                    key={query.id}
                    className={`bg-white rounded-2xl border p-5 sm:p-6 space-y-3 ${
                      query.resolved ? 'border-[#101A3B]/8 opacity-80' : 'border-[#101A3B]/16'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#101A3B]/60 mb-1">
                          <span className="font-semibold text-[#EA580C]">{query.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortTimestamp(query.createdAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span className={query.resolved ? 'text-[#0F766E] font-semibold' : 'font-semibold text-[#101A3B]'}>
                            {query.resolved ? 'Resolved' : 'Open'}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-[#101A3B]">{query.name}</h3>
                        <p className="text-xs text-[#101A3B]/65">
                          {query.email} · <span className="font-mono">+91 {query.phone}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={buildWhatsAppUrl(
                            query.phone,
                            `Hi ${query.name}, thank you for contacting ${EVENT_CONFIG.eventName} regarding "${query.category}". `
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-3.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Reply on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleToggleQuery(query)}
                          className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            query.resolved
                              ? 'border border-[#101A3B]/20 text-[#101A3B] hover:bg-[#F2ECDE]'
                              : 'bg-[#101A3B] hover:bg-[#182654] text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{query.resolved ? 'Reopen' : 'Mark Resolved'}</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[#101A3B]/80 leading-relaxed pt-2 border-t border-[#101A3B]/8">
                      {query.message}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
