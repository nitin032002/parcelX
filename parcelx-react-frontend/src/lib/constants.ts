import type { ParcelStatus, UserRole } from '../types/api';

export const PARCEL_STATUS_ORDER: readonly ParcelStatus[] = [
  'BOOKED',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
] as const;

export const ALL_PARCEL_STATUSES: readonly ParcelStatus[] = [
  ...PARCEL_STATUS_ORDER,
  'DELIVERY_FAILED',
  'CANCELLED',
] as const;

export interface StatusMeta {
  label: string;
  shortDescription: string;
  badgeClasses: string;
  dotColor: string;
  stepActionLabel?: string;
}

export const STATUS_META: Record<ParcelStatus, StatusMeta> = {
  BOOKED: {
    label: 'Booked',
    shortDescription: 'Order received and awaiting courier pickup.',
    badgeClasses: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
    dotColor: 'bg-sky-500',
  },
  PICKED_UP: {
    label: 'Picked Up',
    shortDescription: 'Collected from sender and entering the network.',
    badgeClasses: 'bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-200',
    dotColor: 'bg-cyan-500',
    stepActionLabel: 'Mark Picked Up',
  },
  IN_TRANSIT: {
    label: 'In Transit',
    shortDescription: 'Moving between sorting hubs toward destination.',
    badgeClasses: 'bg-[#0a0b0c] text-[#F7F5EF] ring-1 ring-inset ring-[#0a0b0c]',
    dotColor: 'bg-[#0a0b0c]',
    stepActionLabel: 'Start Transit',
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    shortDescription: 'With local courier for final delivery.',
    badgeClasses: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
    dotColor: 'bg-amber-500',
    stepActionLabel: 'Out for Delivery',
  },
  DELIVERED: {
    label: 'Delivered',
    shortDescription: 'Successfully delivered to the recipient.',
    badgeClasses: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    dotColor: 'bg-emerald-500',
    stepActionLabel: 'Mark Delivered',
  },
  DELIVERY_FAILED: {
    label: 'Delivery Failed',
    shortDescription: 'Delivery could not be completed; another attempt can be scheduled.',
    badgeClasses: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    dotColor: 'bg-rose-500',
  },
  CANCELLED: {
    label: 'Cancelled',
    shortDescription: 'Shipment was cancelled and will not proceed.',
    badgeClasses: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    dotColor: 'bg-rose-500',
  },
};

export const NEXT_COURIER_STATUS: Record<ParcelStatus, ParcelStatus | null> = {
  BOOKED: 'PICKED_UP',
  PICKED_UP: 'IN_TRANSIT',
  IN_TRANSIT: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
  DELIVERED: null,
  DELIVERY_FAILED: 'OUT_FOR_DELIVERY',
  CANCELLED: null,
};

export const TERMINAL_STATUSES: ReadonlySet<ParcelStatus> = new Set([
  'DELIVERED',
  'CANCELLED',
]);

export function isTerminalStatus(status: ParcelStatus): boolean {
  return TERMINAL_STATUSES.has(status);
}

export const ROLE_LABEL: Record<UserRole, string> = {
  CUSTOMER: 'Customer',
  COURIER: 'Delivery Agent',
  DELIVERY_AGENT: 'Delivery Agent',
  ADMIN: 'Admin',
};

export const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  CUSTOMER: 'bg-[#141516]/8 text-[#141516] ring-1 ring-inset ring-[#141516]/15',
  COURIER: 'bg-[#e2dedd] text-[#141516] ring-1 ring-inset ring-[#141516]/25',
  DELIVERY_AGENT: 'bg-[#e2dedd] text-[#141516] ring-1 ring-inset ring-[#141516]/25',
  ADMIN: 'bg-[#0a0b0c] text-[#F7F5EF] ring-1 ring-inset ring-[#0a0b0c]',
};

export const ROLE_HOME_PATH: Record<UserRole, string> = {
  CUSTOMER: '/dashboard',
  COURIER: '/courier',
  DELIVERY_AGENT: '/courier',
  ADMIN: '/admin',
};

export const VALIDATION_LIMITS = {
  emailMax: 254,
  passwordMin: 12,
  passwordMax: 72,
  staffPasswordMin: 8,
  staffPasswordMax: 15,
  nameMax: 120,
  phoneMax: 32,
  addressMax: 500,
  weightMin: 0.01,
  weightMax: 999999.99,
} as const;
