import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../../lib/api-client';
import { isValidEmail } from '../../lib/formatters';
import type { ParcelResponse } from '../../types/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Field';
import { Modal } from '../ui/Overlays';

interface AssignCourierModalProps {
  parcel: ParcelResponse | null;
  knownCourierEmails: string[];
  isSubmitting: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (trackingNumber: string, courierEmail: string) => void;
}

export function AssignCourierModal({
  parcel,
  knownCourierEmails,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: AssignCourierModalProps) {
  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setEmail(parcel?.assignedCourierEmail ?? '');
    setValidationError(null);
  }, [parcel]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!parcel) return;
    if (!isValidEmail(email)) {
      setValidationError('Enter a valid courier email address.');
      return;
    }
    setValidationError(null);
    onSubmit(parcel.trackingNumber, email.trim().toLowerCase());
  };

  const serverError =
    error instanceof ApiError
      ? error.fieldErrors?.deliveryAgentEmail ?? error.fieldErrors?.courierEmail ?? error.message
      : error instanceof Error
        ? error.message
        : null;

  return (
    <Modal
      open={Boolean(parcel)}
      onClose={onClose}
      title={parcel?.assignedCourierEmail ? 'Reassign Delivery Agent' : 'Assign Delivery Agent'}
      description={
        parcel
          ? `Choose a delivery-agent account for parcel ${parcel.trackingNumber}.`
          : undefined
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Delivery Agent Email"
          name="courierEmail"
          type="email"
          list="known-couriers"
          placeholder="agent@parcelx.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={validationError ?? serverError ?? undefined}
          hint={
            knownCourierEmails.length > 0
              ? 'Type a delivery-agent email or pick from previously seen agents.'
              : 'Enter the email of a DELIVERY_AGENT account.'
          }
          autoFocus
        />
        <datalist id="known-couriers">
          {knownCourierEmails.map((courierEmail) => (
            <option key={courierEmail} value={courierEmail} />
          ))}
        </datalist>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Save Assignment
          </Button>
        </div>
      </form>
    </Modal>
  );
}
