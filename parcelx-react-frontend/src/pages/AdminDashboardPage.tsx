import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Ban,
  CheckCircle2,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  assignCourierToParcel,
  cancelParcelAdmin,
  createStaffAccount,
  getAllParcelsAdmin,
} from '../api/admin.api';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api-client';
import {
  ALL_PARCEL_STATUSES,
  ROLE_BADGE_CLASSES,
  ROLE_LABEL,
  STATUS_META,
  VALIDATION_LIMITS,
  isTerminalStatus,
} from '../lib/constants';
import { classNames, isValidEmail } from '../lib/formatters';
import type { ParcelResponse, ParcelStatus, StaffAccountResponse, UserRole } from '../types/api';
import { AssignCourierModal } from '../components/parcels/AssignCourierModal';
import { ConfirmDialog } from '../components/parcels/ConfirmDialog';
import { ParcelDetailDrawer } from '../components/parcels/ParcelDetailDrawer';
import { ParcelStatsStrip } from '../components/parcels/ParcelStatsStrip';
import { ParcelTable } from '../components/parcels/ParcelTable';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Field';
import { Badge, Card, EmptyState, Spinner } from '../components/ui/Surface';

type AdminTab = 'parcels' | 'staff';
type AssignmentFilter = 'ALL' | 'ASSIGNED' | 'UNASSIGNED';

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<AdminTab>('parcels');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ParcelStatus>('ALL');
  const [assignmentFilter, setAssignmentFilter] = useState<AssignmentFilter>('ALL');
  const [search, setSearch] = useState('');

  const [selectedParcel, setSelectedParcel] = useState<ParcelResponse | null>(null);
  const [assignTarget, setAssignTarget] = useState<ParcelResponse | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ParcelResponse | null>(null);

  // Staff account creation form state
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<Extract<UserRole, 'COURIER' | 'DELIVERY_AGENT' | 'ADMIN'>>('DELIVERY_AGENT');
  const [staffErrors, setStaffErrors] = useState<Record<string, string>>({});
  const [staffFormError, setStaffFormError] = useState<string | null>(null);
  const [createdStaff, setCreatedStaff] = useState<StaffAccountResponse[]>([]);

  const parcelsQuery = useQuery({
    queryKey: ['admin', 'parcels'],
    queryFn: getAllParcelsAdmin,
  });

  const assignMutation = useMutation({
    mutationFn: ({ trackingNumber, courierEmail }: { trackingNumber: string; courierEmail: string }) =>
      assignCourierToParcel(trackingNumber, courierEmail),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'parcels'] });
      showToast({
        tone: 'success',
        title: 'Delivery agent assigned',
        description: `${updated.assignedCourierEmail} â†’ ${updated.trackingNumber}`,
      });
      setAssignTarget(null);
      if (selectedParcel?.trackingNumber === updated.trackingNumber) {
        setSelectedParcel(updated);
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (trackingNumber: string) => cancelParcelAdmin(trackingNumber),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'parcels'] });
      queryClient.invalidateQueries({ queryKey: ['tracking', updated.trackingNumber] });
      showToast({
        tone: 'success',
        title: 'Parcel cancelled',
        description: updated.trackingNumber,
      });
      setCancelTarget(null);
      if (selectedParcel?.trackingNumber === updated.trackingNumber) {
        setSelectedParcel(updated);
      }
    },
    onError: (error) => {
      showToast({
        tone: 'error',
        title: 'Cancellation failed',
        description: error instanceof ApiError ? error.message : 'Please try again.',
      });
    },
  });

  const createStaffMutation = useMutation({
    mutationFn: createStaffAccount,
    onSuccess: (account) => {
      setCreatedStaff((prev) => [account, ...prev.filter((item) => item.email !== account.email)]);
      setStaffEmail('');
      setStaffPassword('');
      setStaffErrors({});
      setStaffFormError(null);
      showToast({
        tone: 'success',
        title: `${ROLE_LABEL[account.role]} account created`,
        description: account.email,
      });
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.fieldErrors) setStaffErrors(error.fieldErrors);
        setStaffFormError(error.message);
      } else {
        setStaffFormError('Could not create staff account.');
      }
    },
  });

  const parcels = parcelsQuery.data ?? [];

  const knownCourierEmails = useMemo(() => {
    const emails = new Set<string>();
    for (const p of parcels) {
      if (p.assignedCourierEmail) emails.add(p.assignedCourierEmail);
    }
    for (const staff of createdStaff) {
      if (staff.role === 'COURIER' || staff.role === 'DELIVERY_AGENT') emails.add(staff.email);
    }
    return Array.from(emails).sort();
  }, [parcels, createdStaff]);

  const stats = useMemo(() => {
    const unassigned = parcels.filter(
      (p) => !p.assignedCourierEmail && !isTerminalStatus(p.status),
    ).length;
    const active = parcels.filter((p) => !isTerminalStatus(p.status)).length;
    const delivered = parcels.filter((p) => p.status === 'DELIVERED').length;
    return [
      {
        label: 'Total Parcels',
        value: parcels.length,
        icon: <Package className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-[#141516]/8 text-[#141516]/80',
      },
      {
        label: 'Needs Courier',
        value: unassigned,
        icon: <Users className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600',
      },
      {
        label: 'Active Shipments',
        value: active,
        icon: <Truck className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-[#e2dedd] text-[#0a0b0c]',
      },
      {
        label: 'Delivered',
        value: delivered,
        icon: <CheckCircle2 className="h-4 w-4" />,
        accentClass: 'flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600',
      },
    ];
  }, [parcels]);

  const filteredParcels = useMemo(() => {
    const term = search.trim().toLowerCase();
    return parcels.filter((parcel) => {
      if (statusFilter !== 'ALL' && parcel.status !== statusFilter) return false;
      if (assignmentFilter === 'ASSIGNED' && !parcel.assignedCourierEmail) return false;
      if (assignmentFilter === 'UNASSIGNED' && parcel.assignedCourierEmail) return false;
      if (!term) return true;
      return (
        parcel.trackingNumber.toLowerCase().includes(term) ||
        parcel.recipientName.toLowerCase().includes(term) ||
        (parcel.customerEmail ?? '').toLowerCase().includes(term) ||
        (parcel.assignedCourierEmail ?? '').toLowerCase().includes(term) ||
        parcel.deliveryAddress.toLowerCase().includes(term)
      );
    });
  }, [parcels, statusFilter, assignmentFilter, search]);

  const handleStaffSubmit = (event: FormEvent) => {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!isValidEmail(staffEmail)) {
      errors.email = 'Enter a valid email address.';
    }
    if (staffPassword.length < VALIDATION_LIMITS.staffPasswordMin) {
      errors.password = `Password must be at least ${VALIDATION_LIMITS.staffPasswordMin} characters.`;
    } else if (staffPassword.length > VALIDATION_LIMITS.staffPasswordMax) {
      errors.password = `Password cannot exceed ${VALIDATION_LIMITS.staffPasswordMax} characters.`;
    }
    if (Object.keys(errors).length > 0) {
      setStaffErrors(errors);
      setStaffFormError(null);
      return;
    }

    setStaffErrors({});
    setStaffFormError(null);
    createStaffMutation.mutate({
      email: staffEmail.trim(),
      password: staffPassword,
      role: staffRole,
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0a0b0c] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Operations
          </div>
          <h1 className="font-display uppercase mt-1 text-2xl font-bold tracking-tight text-[#141516] sm:text-3xl">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-[#141516]/65">
            Oversee all parcels, assign couriers, and provision staff accounts.
          </p>
        </div>
        {activeTab === 'parcels' ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => parcelsQuery.refetch()}
            isLoading={parcelsQuery.isFetching}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        ) : null}
      </header>

      <div className="flex border-b border-[#141516]/14" role="tablist" aria-label="Admin sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'parcels'}
          onClick={() => setActiveTab('parcels')}
          className={classNames(
            'cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors',
            activeTab === 'parcels'
              ? 'border-indigo-600 text-[#0a0b0c]'
              : 'border-transparent text-[#8f8b8a] hover:text-[#141516]',
          )}
        >
          All Parcels ({parcels.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'staff'}
          onClick={() => setActiveTab('staff')}
          className={classNames(
            'cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors',
            activeTab === 'staff'
              ? 'border-indigo-600 text-[#0a0b0c]'
              : 'border-transparent text-[#8f8b8a] hover:text-[#141516]',
          )}
        >
          Staff Accounts
        </button>
      </div>

      {activeTab === 'parcels' ? (
        <div className="space-y-6">
          <ParcelStatsStrip stats={stats} />

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-[#141516]/14 p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', ...ALL_PARCEL_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={classNames(
                        'cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                        statusFilter === status
                          ? 'bg-[#0a0b0c] text-white'
                          : 'bg-[#141516]/8 text-[#141516]/65 hover:bg-[#141516]/14 hover:text-[#141516]',
                      )}
                    >
                      {status === 'ALL' ? 'All' : STATUS_META[status].label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <select
                    aria-label="Filter by assignment"
                    value={assignmentFilter}
                    onChange={(e) => setAssignmentFilter(e.target.value as AssignmentFilter)}
                    className="h-9 rounded-lg border border-[#141516]/20 bg-white px-3 text-xs font-medium text-[#141516]/80 focus:border-[#0a0b0c] focus:ring-2 focus:ring-[#0a0b0c]/15 focus:outline-none"
                  >
                    <option value="ALL">All assignments</option>
                    <option value="UNASSIGNED">Unassigned only</option>
                    <option value="ASSIGNED">Assigned only</option>
                  </select>

                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8f8b8a]/80" />
                    <input
                      type="search"
                      placeholder="Search ID, email, recipient..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="h-9 w-full rounded-lg border border-[#141516]/20 bg-white pr-3 pl-9 text-sm text-[#141516] placeholder:text-[#8f8b8a]/80 focus:border-[#0a0b0c] focus:ring-2 focus:ring-[#0a0b0c]/15 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {parcelsQuery.isLoading ? (
              <Spinner label="Loading all parcels..." />
            ) : parcelsQuery.isError ? (
              <EmptyState
                icon={<Ban className="h-6 w-6 text-rose-500" />}
                title="Could not load admin parcels"
                description={
                  parcelsQuery.error instanceof Error
                    ? parcelsQuery.error.message
                    : 'An unexpected error occurred.'
                }
                action={
                  <Button variant="secondary" onClick={() => parcelsQuery.refetch()}>
                    Retry
                  </Button>
                }
              />
            ) : filteredParcels.length === 0 ? (
              <EmptyState
                icon={<Package className="h-6 w-6" />}
                title={parcels.length === 0 ? 'No parcels booked yet' : 'No matching parcels'}
                description={
                  parcels.length === 0
                    ? 'Customer parcel bookings will appear here for courier dispatch.'
                    : 'Clear or adjust your filters to view more parcels.'
                }
              />
            ) : (
              <ParcelTable
                parcels={filteredParcels}
                showCustomer
                showCourier
                onSelectParcel={setSelectedParcel}
                renderActions={(parcel) => (
                  <>
                    {!isTerminalStatus(parcel.status) ? (
                      <>
                        {parcel.status === 'BOOKED' ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              assignMutation.reset();
                              setAssignTarget(parcel);
                            }}
                          >
                            {parcel.assignedCourierEmail ? 'Reassign' : 'Assign Agent'}
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                          onClick={() => setCancelTarget(parcel)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : null}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedParcel(parcel)}
                    >
                      Details
                    </Button>
                  </>
                )}
              />
            )}
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e2dedd] text-[#0a0b0c]">
                <UserPlus className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display uppercase text-base font-semibold text-[#141516]">
                  Create Staff Account
                </h2>
                <p className="text-xs text-[#8f8b8a]">
                  Provision a new delivery-agent or admin account.
                </p>
              </div>
            </div>

            <form onSubmit={handleStaffSubmit} className="mt-6 space-y-4" noValidate>
              {staffFormError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                  {staffFormError}
                </div>
              ) : null}

              <Input
                label="Staff Email"
                name="staffEmail"
                type="email"
                placeholder="courier@parcelx.com"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                error={staffErrors.email}
              />

              <Input
                label="Initial Password"
                name="staffPassword"
                type="password"
                placeholder="8 to 15 characters"
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                error={staffErrors.password}
                hint={`${staffPassword.length}/${VALIDATION_LIMITS.staffPasswordMin} min characters (max ${VALIDATION_LIMITS.staffPasswordMax}).`}
              />

              <Select
                label="Role"
                name="staffRole"
                value={staffRole}
                onChange={(e) =>
                  setStaffRole(e.target.value as Extract<UserRole, 'COURIER' | 'DELIVERY_AGENT' | 'ADMIN'>)
                }
                error={staffErrors.role}
              >
                <option value="DELIVERY_AGENT">Delivery Agent (delivery updates)</option>
                <option value="ADMIN">Admin (full operations access)</option>
              </Select>

              <Button type="submit" isLoading={createStaffMutation.isPending} className="w-full">
                <UserPlus className="h-4 w-4" />
                Create Account
              </Button>
            </form>
          </Card>

          <Card className="p-6">
            <h2 className="font-display uppercase text-base font-semibold text-[#141516]">
              Known Couriers & Session Activity
            </h2>
            <p className="mt-1 text-xs text-[#8f8b8a]">
              The backend currently exposes account creation only (no list-users endpoint).
              Accounts created during this session and couriers seen on existing parcels are
              listed below for quick assignment.
            </p>

            {createdStaff.length > 0 ? (
              <div className="mt-5">
                <h3 className="text-xs font-semibold tracking-wide text-[#8f8b8a] uppercase">
                  Created This Session
                </h3>
                <ul className="mt-2 divide-y divide-[#141516]/10 rounded-xl border border-[#141516]/14">
                  {createdStaff.map((staff) => (
                    <li
                      key={staff.email}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                    >
                      <span className="truncate font-medium text-[#141516]">{staff.email}</span>
                      <Badge className={ROLE_BADGE_CLASSES[staff.role]}>
                        {ROLE_LABEL[staff.role]}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-5">
              <h3 className="text-xs font-semibold tracking-wide text-[#8f8b8a] uppercase">
                Courier Autocomplete Suggestions ({knownCourierEmails.length})
              </h3>
              {knownCourierEmails.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-[#141516]/14 px-4 py-6 text-center text-xs text-[#8f8b8a]">
                  No courier emails recorded yet. Create a COURIER account to get started.
                </p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {knownCourierEmails.map((email) => (
                    <li
                      key={email}
                      className="rounded-full bg-[#141516]/8 px-3 py-1 text-xs font-medium text-[#141516]/80"
                    >
                      {email}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      )}

      <AssignCourierModal
        parcel={assignTarget}
        knownCourierEmails={knownCourierEmails}
        isSubmitting={assignMutation.isPending}
        error={assignMutation.error}
        onClose={() => {
          assignMutation.reset();
          setAssignTarget(null);
        }}
        onSubmit={(trackingNumber, courierEmail) =>
          assignMutation.mutate({ trackingNumber, courierEmail })
        }
      />

      <ParcelDetailDrawer
        parcel={selectedParcel}
        onClose={() => setSelectedParcel(null)}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this parcel?"
        description={
          cancelTarget
            ? `Admin cancellation will permanently mark ${cancelTarget.trackingNumber} as Cancelled.`
            : ''
        }
        confirmLabel="Cancel Parcel"
        isLoading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget.trackingNumber);
        }}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
