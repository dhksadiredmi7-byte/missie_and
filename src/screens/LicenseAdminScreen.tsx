import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Crown,
  History,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Search,
  Shield,
  ShieldOff,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  evaluateLicense,
  formatLicenseDate,
  formatLicenseDateTime,
  formatRemainingDuration,
  type EffectiveLicenseStatus,
  type LicenseEventRecord,
  type LicenseRecord,
} from '../licensing/licenseEngine';
import {
  fetchLicenseEvents,
  fetchServerTimeMs,
  ownerExtendTrial,
  ownerGrantPermanentLicense,
  ownerReactivateLicense,
  ownerRevokePermanentLicense,
  ownerSuspendLicense,
  subscribeToAllLicenses,
} from '../licensing/licenseService';
import { PrimaryButton } from '../components/CommonUI';

type FilterTab = 'ALL' | 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'PERMANENT';

export const LicenseAdminScreen: React.FC = () => {
  const { firebaseUser, isOwnerAdmin, language, goBack, showToast } = useStore();
  const isBn = language === 'BN';

  const [records, setRecords] = useState<LicenseRecord[]>([]);
  const [serverNowMs, setServerNowMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('ALL');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const [selectedRecord, setSelectedRecord] = useState<LicenseRecord | null>(null);
  const [customDays, setCustomDays] = useState('7');
  const [actionNote, setActionNote] = useState('');
  const [events, setEvents] = useState<LicenseEventRecord[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  const refreshServerClock = async () => {
    if (!firebaseUser) return;
    try {
      const ts = await fetchServerTimeMs(firebaseUser.uid);
      setServerNowMs(ts);
    } catch {
      // Keep last known server timestamp
    }
  };

  useEffect(() => {
    if (!firebaseUser || !isOwnerAdmin) {
      setLoading(false);
      return;
    }

    void refreshServerClock();

    const unsub = subscribeToAllLicenses(
      (list) => {
        setRecords(list);
        setLoading(false);
        setErrorMsg(null);
      },
      (err) => {
        setLoading(false);
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load client licenses.');
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser, isOwnerAdmin]);

  const enriched = useMemo(() => {
    return records.map((rec) => ({
      record: rec,
      evaluation: evaluateLicense(rec, serverNowMs),
    }));
  }, [records, serverNowMs]);

  const counts = useMemo(() => {
    const out = { all: enriched.length, active: 0, expired: 0, suspended: 0, permanent: 0 };
    enriched.forEach(({ evaluation }) => {
      if (evaluation.effectiveStatus === 'ACTIVE') out.active++;
      if (evaluation.effectiveStatus === 'EXPIRED') out.expired++;
      if (evaluation.effectiveStatus === 'SUSPENDED') out.suspended++;
      if (evaluation.effectiveStatus === 'PERMANENT') out.permanent++;
    });
    return out;
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enriched.filter(({ record, evaluation }) => {
      if (filterTab !== 'ALL' && evaluation.effectiveStatus !== filterTab) return false;
      if (!q) return true;
      return (
        record.email.toLowerCase().includes(q) ||
        record.displayName.toLowerCase().includes(q) ||
        record.userId.toLowerCase().includes(q)
      );
    });
  }, [enriched, filterTab, searchQuery]);

  const openManageModal = async (rec: LicenseRecord) => {
    setSelectedRecord(rec);
    setCustomDays('7');
    setActionNote('');
    setEvents([]);
    setEventsLoading(true);
    try {
      const log = await fetchLicenseEvents(rec.userId);
      setEvents(log);
    } catch {
      setEvents([]);
    } finally {
      setEventsLoading(false);
    }
  };

  const runAction = async (rec: LicenseRecord, label: string, fn: () => Promise<void>) => {
    if (!firebaseUser) return;
    setBusyUid(rec.userId);
    try {
      await fn();
      await refreshServerClock();
      showToast(label);
      if (selectedRecord?.userId === rec.userId) {
        const log = await fetchLicenseEvents(rec.userId);
        setEvents(log);
        setActionNote('');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusyUid(null);
    }
  };

  if (!isOwnerAdmin || !firebaseUser) {
    return (
      <div className="space-y-4 px-4 pt-5 pb-10 sm:px-5">
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            className="mg-press flex h-10 w-10 items-center justify-center rounded-full border border-mg bg-mg-surface text-mg-primary cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          </button>
          <h1 className="text-xl font-bold text-mg-primary">
            {isBn ? 'লাইসেন্স কনসোল' : 'License Console'}
          </h1>
        </header>
        <div className="radius-card border border-mg bg-mg-surface p-5 text-center space-y-2">
          <Shield className="mx-auto h-7 w-7 text-mg-alert" strokeWidth={1.75} />
          <p className="text-sm font-semibold text-mg-primary">Owner access required</p>
          <p className="text-xs text-mg-secondary">
            Sign in with the verified owner account to manage client licenses.
          </p>
        </div>
      </div>
    );
  }

  const latestSelected =
    selectedRecord ? records.find((r) => r.userId === selectedRecord.userId) ?? selectedRecord : null;
  const latestSelectedEval = latestSelected ? evaluateLicense(latestSelected, serverNowMs) : null;

  return (
    <div className="space-y-4 px-4 pt-5 pb-10 sm:px-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            className="mg-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-mg bg-mg-surface text-mg-primary cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Owner Admin
            </p>
            <h1 className="truncate text-[22px] font-bold leading-tight text-mg-primary">
              {isBn ? 'লাইসেন্স কনসোল' : 'License Console'}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            void refreshServerClock();
            showToast('Server clock synced');
          }}
          aria-label="Sync server time"
          className="mg-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-mg bg-mg-surface text-mg-primary cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </header>

      {/* Server clock readout */}
      <div className="flex items-center gap-2 radius-card border border-mg bg-mg-surface px-3.5 py-2.5 text-xs">
        <Clock className="h-3.5 w-3.5 shrink-0 text-mg-accent" strokeWidth={1.8} />
        <span className="text-mg-secondary">Server time:</span>
        <span className="min-w-0 truncate font-semibold text-mg-primary tabular-nums">
          {formatLicenseDateTime(serverNowMs)}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <MiniStat label="All" value={counts.all} />
        <MiniStat label="Trial" value={counts.active} />
        <MiniStat label="Paid" value={counts.permanent} />
        <MiniStat label="Locked" value={counts.expired + counts.suspended} />
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-secondary"
          strokeWidth={1.75}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search client email, name, or UID…"
          className="h-[44px] w-full rounded-full border border-mg bg-mg-surface pl-10 pr-4 text-xs text-mg-primary placeholder:text-mg-secondary focus:border-[#E0A458] focus:outline-none"
        />
      </div>

      {/* Filter pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {(['ALL', 'ACTIVE', 'PERMANENT', 'EXPIRED', 'SUSPENDED'] as FilterTab[]).map((tab) => {
          const active = filterTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterTab(tab)}
              className={`mg-press shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold cursor-pointer ${
                active
                  ? 'border-transparent bg-mg-primary text-[var(--mg-on-primary)]'
                  : 'border-mg bg-mg-surface text-mg-secondary'
              }`}
            >
              {tab === 'ALL'
                ? `All (${counts.all})`
                : tab === 'ACTIVE'
                ? `Active (${counts.active})`
                : tab === 'PERMANENT'
                ? `Permanent (${counts.permanent})`
                : tab === 'EXPIRED'
                ? `Expired (${counts.expired})`
                : `Suspended (${counts.suspended})`}
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-[18px] border border-mg mg-shimmer" />
          ))}
        </div>
      )}

      {!loading && errorMsg && (
        <div className="radius-card border border-mg-alert/35 bg-mg-surface p-4 text-xs text-mg-alert mg-wrap-anywhere">
          {errorMsg}
        </div>
      )}

      {!loading && !errorMsg && filtered.length === 0 && (
        <div className="radius-card border border-mg bg-mg-surface p-6 text-center space-y-1.5">
          <p className="text-sm font-semibold text-mg-primary">No matching client licenses</p>
          <p className="text-xs text-mg-secondary">
            Clients appear here automatically after their first sign-in activates a 7-day trial.
          </p>
        </div>
      )}

      {/* Client License Cards */}
      <div className="space-y-2.5">
        {filtered.map(({ record, evaluation }) => {
          const isBusy = busyUid === record.userId;
          return (
            <div
              key={record.userId}
              className="radius-card border border-mg bg-mg-surface p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-mg-primary">
                    {record.displayName}
                  </p>
                  <p className="truncate text-xs text-mg-secondary">{record.email}</p>
                </div>
                <StatusChip status={evaluation.effectiveStatus} />
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-xl bg-mg-surface-alt/70 px-2.5 py-2">
                  <span className="text-mg-secondary">Remaining</span>
                  <p className="font-semibold text-mg-primary tabular-nums">
                    {formatRemainingDuration(evaluation.remainingMs)}
                  </p>
                </div>
                <div className="rounded-xl bg-mg-surface-alt/70 px-2.5 py-2">
                  <span className="text-mg-secondary">Expires</span>
                  <p className="font-semibold text-mg-primary tabular-nums">
                    {record.plan === 'PERMANENT' ? 'Never' : formatLicenseDate(record.expiresAtMs)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {record.status === 'ACTIVE' ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void runAction(record, `Suspended ${record.email}`, () =>
                        ownerSuspendLicense(record, 'Suspended from Owner Console.', firebaseUser)
                      )
                    }
                    className="mg-press inline-flex h-9 items-center gap-1 rounded-full border border-mg-alert/40 bg-mg-surface px-3 text-[11px] font-semibold text-mg-alert cursor-pointer disabled:opacity-50"
                  >
                    <PauseCircle className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void runAction(record, `Reactivated ${record.email}`, () =>
                        ownerReactivateLicense(record, 'Reactivated from Owner Console.', firebaseUser)
                      )
                    }
                    className="mg-press inline-flex h-9 items-center gap-1 rounded-full border border-[#E0A458]/50 bg-mg-surface px-3 text-[11px] font-semibold text-mg-primary cursor-pointer disabled:opacity-50"
                  >
                    <PlayCircle className="h-3.5 w-3.5 text-[#E0A458]" strokeWidth={1.8} />
                    Reactivate
                  </button>
                )}

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    void runAction(record, `Extended ${record.email} by 7 days`, () =>
                      ownerExtendTrial(record, 7, 'Extended +7 days from Owner Console.', firebaseUser)
                    )
                  }
                  className="mg-press inline-flex h-9 items-center gap-1 rounded-full border border-mg bg-mg-surface-alt px-3 text-[11px] font-semibold text-mg-primary cursor-pointer disabled:opacity-50"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-mg-accent" strokeWidth={1.8} />
                  +7d
                </button>

                {record.plan !== 'PERMANENT' && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      void runAction(record, `Granted permanent license to ${record.email}`, () =>
                        ownerGrantPermanentLicense(
                          record,
                          'Permanent paid license granted.',
                          firebaseUser
                        )
                      )
                    }
                    className="mg-press inline-flex h-9 items-center gap-1 rounded-full border border-[#E0A458]/55 bg-[#E0A458]/15 px-3 text-[11px] font-semibold text-mg-primary cursor-pointer disabled:opacity-50"
                  >
                    <Crown className="h-3.5 w-3.5 text-[#E0A458]" strokeWidth={1.8} />
                    Permanent
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => void openManageModal(record)}
                  className="mg-press ml-auto inline-flex h-9 items-center gap-1 rounded-full border border-mg bg-mg-surface px-3 text-[11px] font-semibold text-mg-secondary hover:text-mg-primary cursor-pointer"
                >
                  Manage
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manage Client Modal */}
      {latestSelected && latestSelectedEval && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] w-full max-w-[400px] overflow-y-auto rounded-[24px] border border-mg bg-mg-surface p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
                  Manage Client License
                </p>
                <h2 className="truncate text-lg font-bold text-mg-primary">
                  {latestSelected.displayName}
                </h2>
                <p className="text-xs text-mg-secondary mg-wrap-anywhere">{latestSelected.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close"
                className="mg-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-mg bg-mg-surface-alt text-mg-primary cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-mg bg-mg-surface-alt/60 px-3.5 py-2.5 text-xs">
              <StatusChip status={latestSelectedEval.effectiveStatus} />
              <span className="font-semibold text-mg-primary tabular-nums">
                {formatRemainingDuration(latestSelectedEval.remainingMs)}
              </span>
            </div>

            <div className="divide-y divide-[var(--mg-border)] overflow-hidden rounded-xl border border-mg text-xs">
              <div className="flex justify-between gap-2 px-3.5 py-2">
                <span className="text-mg-secondary">Activated</span>
                <span className="font-medium text-mg-primary tabular-nums">
                  {formatLicenseDateTime(latestSelected.activatedAtMs)}
                </span>
              </div>
              <div className="flex justify-between gap-2 px-3.5 py-2">
                <span className="text-mg-secondary">Expires</span>
                <span className="font-medium text-mg-primary tabular-nums">
                  {latestSelected.plan === 'PERMANENT'
                    ? 'Never (Permanent)'
                    : formatLicenseDateTime(latestSelected.expiresAtMs)}
                </span>
              </div>
              <div className="flex justify-between gap-2 px-3.5 py-2">
                <span className="text-mg-secondary">Extensions granted</span>
                <span className="font-medium text-mg-primary tabular-nums">
                  {latestSelected.trialExtensions}
                </span>
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-mg-secondary">Owner note (saved to audit log)</span>
              <input
                type="text"
                maxLength={300}
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                placeholder="e.g. Paid via bKash, renewed for 30 days…"
                className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-xs text-mg-primary focus:border-[#E0A458] focus:outline-none"
              />
            </label>

            {/* Extend Trial controls */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-mg-primary">Extend trial / renew</p>
              <div className="flex gap-1.5">
                {[7, 14, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={busyUid === latestSelected.userId}
                    onClick={() =>
                      void runAction(
                        latestSelected,
                        `Extended by ${d} days`,
                        () =>
                          ownerExtendTrial(
                            latestSelected,
                            d,
                            actionNote || `Extended +${d} days.`,
                            firebaseUser
                          )
                      )
                    }
                    className="mg-press flex-1 rounded-full border border-mg bg-mg-surface-alt py-2 text-xs font-semibold text-mg-primary cursor-pointer disabled:opacity-50"
                  >
                    +{d}d
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={3650}
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  className="h-[44px] w-24 rounded-xl border border-mg bg-mg-canvas px-3 text-xs text-mg-primary tabular-nums focus:border-[#E0A458] focus:outline-none"
                />
                <PrimaryButton
                  type="button"
                  disabled={busyUid === latestSelected.userId}
                  onClick={() => {
                    const days = Math.round(Number(customDays));
                    if (!Number.isInteger(days) || days < 1 || days > 3650) {
                      showToast('Enter 1–3650 days');
                      return;
                    }
                    void runAction(latestSelected, `Extended by ${days} days`, () =>
                      ownerExtendTrial(
                        latestSelected,
                        days,
                        actionNote || `Extended +${days} days.`,
                        firebaseUser
                      )
                    );
                  }}
                  className="h-[44px] flex-1 text-xs"
                >
                  Apply custom days
                </PrimaryButton>
              </div>
            </div>

            {/* Plan & status actions */}
            <div className="grid grid-cols-2 gap-2">
              {latestSelected.plan !== 'PERMANENT' ? (
                <button
                  type="button"
                  disabled={busyUid === latestSelected.userId}
                  onClick={() =>
                    void runAction(latestSelected, 'Permanent license granted', () =>
                      ownerGrantPermanentLicense(
                        latestSelected,
                        actionNote || 'Permanent paid license granted.',
                        firebaseUser
                      )
                    )
                  }
                  className="mg-press flex h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E0A458]/60 bg-[#E0A458]/15 px-3 text-xs font-semibold text-mg-primary cursor-pointer disabled:opacity-50"
                >
                  <Crown className="h-3.5 w-3.5 text-[#E0A458]" strokeWidth={1.8} />
                  Grant Paid
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyUid === latestSelected.userId}
                  onClick={() =>
                    void runAction(latestSelected, 'Converted to 7-day trial', () =>
                      ownerRevokePermanentLicense(
                        latestSelected,
                        7,
                        actionNote || 'Converted back to 7-day trial.',
                        firebaseUser
                      )
                    )
                  }
                  className="mg-press flex h-[44px] items-center justify-center gap-1.5 rounded-full border border-mg bg-mg-surface-alt px-3 text-xs font-semibold text-mg-primary cursor-pointer disabled:opacity-50"
                >
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Set 7d Trial
                </button>
              )}

              {latestSelected.status === 'ACTIVE' ? (
                <button
                  type="button"
                  disabled={busyUid === latestSelected.userId}
                  onClick={() =>
                    void runAction(latestSelected, 'Client suspended', () =>
                      ownerSuspendLicense(
                        latestSelected,
                        actionNote || 'Suspended by owner.',
                        firebaseUser
                      )
                    )
                  }
                  className="mg-press flex h-[44px] items-center justify-center gap-1.5 rounded-full border border-mg-alert/40 bg-mg-surface px-3 text-xs font-semibold text-mg-alert cursor-pointer disabled:opacity-50"
                >
                  <ShieldOff className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Suspend
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyUid === latestSelected.userId}
                  onClick={() =>
                    void runAction(latestSelected, 'Client reactivated', () =>
                      ownerReactivateLicense(
                        latestSelected,
                        actionNote || 'Reactivated by owner.',
                        firebaseUser
                      )
                    )
                  }
                  className="mg-press flex h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E0A458]/50 bg-mg-surface px-3 text-xs font-semibold text-mg-primary cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#E0A458]" strokeWidth={1.8} />
                  Reactivate
                </button>
              )}
            </div>

            {/* Audit History */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-mg-primary">
                <History className="h-3.5 w-3.5 text-mg-accent" strokeWidth={1.8} />
                <span>Audit log</span>
              </div>
              {eventsLoading ? (
                <div className="h-12 rounded-xl mg-shimmer" />
              ) : events.length === 0 ? (
                <p className="text-[11px] text-mg-secondary">No events recorded yet.</p>
              ) : (
                <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-xl border border-mg bg-mg-surface-alt/50 px-3 py-2 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-mg-primary">{ev.action}</span>
                        <span className="text-mg-secondary tabular-nums">
                          {formatLicenseDate(ev.createdAtMs)}
                        </span>
                      </div>
                      {ev.note && (
                        <p className="mt-0.5 text-mg-secondary mg-wrap-anywhere">{ev.note}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MiniStat: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="rounded-[14px] border border-mg bg-mg-surface px-2 py-2.5 text-center">
    <p className="text-lg font-bold text-mg-primary tabular-nums">{value}</p>
    <p className="text-[10px] font-medium text-mg-secondary">{label}</p>
  </div>
);

const StatusChip: React.FC<{ status: EffectiveLicenseStatus }> = ({ status }) => {
  const styles: Record<EffectiveLicenseStatus, string> = {
    ACTIVE: 'border-[#E0A458]/50 bg-[#E0A458]/15 text-mg-primary',
    PERMANENT: 'border-[#E0A458]/70 bg-[#E0A458]/25 text-mg-primary',
    EXPIRED: 'border-mg-alert/40 bg-mg-alert/10 text-mg-alert',
    SUSPENDED: 'border-mg-alert/50 bg-mg-alert/15 text-mg-alert',
  };
  const label: Record<EffectiveLicenseStatus, string> = {
    ACTIVE: 'Trial Active',
    PERMANENT: 'Permanent',
    EXPIRED: 'Expired',
    SUSPENDED: 'Suspended',
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles[status]}`}
    >
      {label[status]}
    </span>
  );
};
