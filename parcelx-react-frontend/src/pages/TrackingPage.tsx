import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Copy, PackageSearch, RefreshCw, Search } from 'lucide-react';
import { trackParcel } from '../api/parcels.api';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api-client';
import { formatTimestamp, normalizeTrackingNumber } from '../lib/formatters';
import { StatusBadge } from '../components/parcels/StatusBadge';
import { StatusStepper } from '../components/parcels/StatusStepper';
import { StatusTimeline } from '../components/parcels/StatusTimeline';
import { Spinner } from '../components/ui/Surface';

export function TrackingPage() {
  const { trackingNumber: routeTrackingNumber } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const activeTracking = routeTrackingNumber
    ? normalizeTrackingNumber(routeTrackingNumber)
    : '';

  const [searchValue, setSearchValue] = useState(activeTracking);

  useEffect(() => {
    setSearchValue(activeTracking);
  }, [activeTracking]);

  const query = useQuery({
    queryKey: ['tracking', activeTracking],
    queryFn: () => trackParcel(activeTracking),
    enabled: Boolean(activeTracking),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) return false;
      return failureCount < 1;
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const normalized = normalizeTrackingNumber(searchValue);
    if (!normalized) return;
    navigate(`/track/${encodeURIComponent(normalized)}`);
  };

  const handleCopy = async () => {
    if (!query.data) return;
    try {
      await navigator.clipboard.writeText(query.data.trackingNumber);
      showToast({ tone: 'success', title: 'Tracking number copied' });
    } catch {
      showToast({ tone: 'error', title: 'Could not copy to clipboard' });
    }
  };

  return (
    <div
      className="mx-auto max-w-4xl space-y-6 pb-8 text-[#141516]"
      style={{ fontFamily: "'Public Sans', system-ui, sans-serif" }}
    >
      {/* Editorial dark header strip */}
      <header className="rounded-3xl bg-[#0a0b0c] px-6 py-8 text-[#F7F5EF] sm:px-9 sm:py-10">
        <p className="text-[11px] font-bold tracking-[0.28em] text-[#F7F5EF]/60 uppercase">
          Live Lookup
        </p>
        <h1
          className="mt-2 text-3xl leading-[1] font-extrabold tracking-tight uppercase sm:text-5xl"
          style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
        >
          Track a <span className="text-[#8f8b8a]">Parcel</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm text-[#F7F5EF]/75">
          Enter a ParcelX tracking number to inspect its current status, active step, and full
          audited event history.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#F7F5EF]/50" />
            <input
              type="text"
              aria-label="Tracking number"
              placeholder="PX..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="h-12 w-full rounded-full border border-white/20 bg-white/10 pr-4 pl-11 font-mono text-sm text-[#F7F5EF] placeholder:font-sans placeholder:text-[#F7F5EF]/45 focus:border-[#F7F5EF] focus:bg-white/14 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-12 cursor-pointer rounded-full bg-[#F7F5EF] px-7 text-xs font-bold tracking-[0.08em] text-[#0a0b0c] uppercase transition hover:bg-white"
          >
            Look Up
          </button>
        </form>
      </header>

      {!activeTracking ? (
        <div className="rounded-3xl border border-[#141516]/15 bg-[#F7F5EF] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0a0b0c] text-[#F7F5EF]">
            <PackageSearch className="h-5 w-5" />
          </div>
          <h2
            className="mt-4 text-lg font-extrabold tracking-tight text-[#141516] uppercase"
            style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
          >
            Enter a tracking number
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#141516]/65">
            Tracking IDs start with PX followed by 20 alphanumeric characters. Lowercase input is
            normalized automatically.
          </p>
        </div>
      ) : query.isLoading ? (
        <div className="rounded-3xl border border-[#141516]/15 bg-[#F7F5EF] px-6 py-12">
          <Spinner label={`Fetching status for ${activeTracking}...`} />
        </div>
      ) : query.isError ? (
        <div className="rounded-3xl border border-[#141516]/15 bg-[#F7F5EF] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/12 text-rose-700">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h2
            className="mt-4 text-xl font-extrabold tracking-tight text-[#141516] uppercase"
            style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
          >
            {query.error instanceof ApiError && query.error.status === 404
              ? 'Parcel not found'
              : 'Unable to load tracking details'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#141516]/65">
            {query.error instanceof ApiError && query.error.status === 404
              ? `No shipment matched tracking number "${activeTracking}". Double-check the ID and try again.`
              : query.error instanceof Error
                ? query.error.message
                : 'An unexpected error occurred.'}
          </p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-6 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#141516]/25 px-5 text-xs font-bold tracking-[0.06em] text-[#141516] uppercase transition hover:border-[#141516]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : query.data ? (
        <div className="space-y-6">
          <section className="rounded-3xl border border-[#141516]/15 bg-[#F7F5EF] p-6 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-[#141516]/14 pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#8f8b8a] uppercase">
                  Tracking Number
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-lg font-bold text-[#141516] sm:text-xl">
                    {query.data.trackingNumber}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#141516]/20 px-3 py-1 text-xs font-bold text-[#141516]/75 transition hover:border-[#141516] hover:text-[#141516]"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <StatusBadge status={query.data.status} />
                <button
                  type="button"
                  onClick={() => query.refetch()}
                  disabled={query.isFetching}
                  aria-label="Refresh tracking status"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#141516]/20 px-3 text-xs font-bold text-[#141516] transition hover:border-[#141516] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${query.isFetching ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>

            <div className="py-7">
              <StatusStepper status={query.data.status} />
            </div>

            <dl className="grid grid-cols-1 gap-4 border-t border-[#141516]/14 pt-5 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-bold tracking-[0.14em] text-[#8f8b8a] uppercase">Booked On</dt>
                <dd className="mt-1 text-sm font-bold text-[#141516] tabular-nums">
                  {formatTimestamp(query.data.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="font-bold tracking-[0.14em] text-[#8f8b8a] uppercase">
                  Last Updated
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#141516] tabular-nums">
                  {formatTimestamp(query.data.updatedAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-[#141516]/15 bg-[#F7F5EF] p-6 sm:p-8">
            <h2
              className="mb-5 text-lg font-extrabold tracking-tight text-[#141516] uppercase"
              style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
            >
              Status History
            </h2>
            <StatusTimeline events={query.data.statusHistory} />
          </section>
        </div>
      ) : null}
    </div>
  );
}
