import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Copy, MapPin, Package, User } from 'lucide-react';
import { createParcel } from '../api/parcels.api';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api-client';
import { VALIDATION_LIMITS } from '../lib/constants';
import { formatWeight, isValidWeightInput } from '../lib/formatters';
import type { ParcelResponse } from '../types/api';
import { Button } from '../components/ui/Button';
import { Input, TextArea } from '../components/ui/Field';
import { Card } from '../components/ui/Surface';

interface ParcelFormState {
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  weightKg: string;
  description: string;
}

const INITIAL_FORM: ParcelFormState = {
  senderName: '',
  senderPhone: '',
  recipientName: '',
  recipientPhone: '',
  pickupAddress: '',
  deliveryAddress: '',
  weightKg: '',
  description: '',
};

export function CreateParcelPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<ParcelFormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [createdParcel, setCreatedParcel] = useState<ParcelResponse | null>(null);

  const mutation = useMutation({
    mutationFn: createParcel,
    onSuccess: (parcel) => {
      queryClient.invalidateQueries({ queryKey: ['parcels', 'mine'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'parcels'] });
      setCreatedParcel(parcel);
      showToast({
        tone: 'success',
        title: 'Parcel booked',
        description: `Tracking number ${parcel.trackingNumber}`,
      });
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.fieldErrors) setFieldErrors(error.fieldErrors);
        setFormError(error.message);
      } else {
        setFormError('Could not create parcel. Please try again.');
      }
    },
  });

  const updateField = (key: keyof ParcelFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validate = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (!form.senderName.trim()) errors.senderName = 'Sender name is required.';
    else if (form.senderName.trim().length > VALIDATION_LIMITS.nameMax) {
      errors.senderName = `Max ${VALIDATION_LIMITS.nameMax} characters.`;
    }
    if (!form.senderPhone.trim()) errors.senderPhone = 'Sender phone is required.';
    else if (form.senderPhone.trim().length > VALIDATION_LIMITS.phoneMax) {
      errors.senderPhone = `Max ${VALIDATION_LIMITS.phoneMax} characters.`;
    }

    if (!form.recipientName.trim()) errors.recipientName = 'Recipient name is required.';
    else if (form.recipientName.trim().length > VALIDATION_LIMITS.nameMax) {
      errors.recipientName = `Max ${VALIDATION_LIMITS.nameMax} characters.`;
    }
    if (!form.recipientPhone.trim()) errors.recipientPhone = 'Recipient phone is required.';
    else if (form.recipientPhone.trim().length > VALIDATION_LIMITS.phoneMax) {
      errors.recipientPhone = `Max ${VALIDATION_LIMITS.phoneMax} characters.`;
    }

    if (!form.pickupAddress.trim()) errors.pickupAddress = 'Pickup address is required.';
    else if (form.pickupAddress.trim().length > VALIDATION_LIMITS.addressMax) {
      errors.pickupAddress = `Max ${VALIDATION_LIMITS.addressMax} characters.`;
    }
    if (!form.deliveryAddress.trim()) errors.deliveryAddress = 'Delivery address is required.';
    else if (form.deliveryAddress.trim().length > VALIDATION_LIMITS.addressMax) {
      errors.deliveryAddress = `Max ${VALIDATION_LIMITS.addressMax} characters.`;
    }

    if (!isValidWeightInput(form.weightKg)) {
      errors.weightKg = 'Enter a weight from 0.01 to 999999.99 kg (max 2 decimals).';
    }
    if (form.description.trim().length > 500) {
      errors.description = 'Description cannot exceed 500 characters.';
    }
    return errors;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError('Please correct the highlighted fields below.');
      return;
    }

    setFieldErrors({});
    setFormError(null);
    mutation.mutate({
      senderName: form.senderName.trim(),
      senderPhone: form.senderPhone.trim(),
      recipientName: form.recipientName.trim(),
      recipientPhone: form.recipientPhone.trim(),
      pickupAddress: form.pickupAddress.trim(),
      deliveryAddress: form.deliveryAddress.trim(),
      weightKg: Number(form.weightKg.trim()),
      description: form.description.trim(),
    });
  };

  const handleCopy = async (trackingNumber: string) => {
    try {
      await navigator.clipboard.writeText(trackingNumber);
      showToast({ tone: 'success', title: 'Tracking number copied' });
    } catch {
      showToast({ tone: 'error', title: 'Could not copy to clipboard' });
    }
  };

  if (createdParcel) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <Card className="p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="font-display uppercase mt-5 text-2xl font-bold tracking-tight text-[#141516]">
            Parcel Booked Successfully
          </h1>
          <p className="mt-2 text-sm text-[#141516]/65">
            Your shipment is registered as <strong>Booked</strong> and ready for courier
            assignment.
          </p>

          <div className="mt-6 rounded-xl border border-[#141516]/14 bg-[#e2dedd]/55 p-4">
            <p className="text-xs font-medium tracking-wide text-[#8f8b8a] uppercase">
              Tracking Number
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2">
              <span className="font-mono text-lg font-bold text-[#141516]">
                {createdParcel.trackingNumber}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopy(createdParcel.trackingNumber)}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
            <p className="mt-3 text-xs text-[#8f8b8a] tabular-nums">
              {createdParcel.recipientName} · {formatWeight(createdParcel.weightKg)}
            </p>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link to={`/track/${createdParcel.trackingNumber}`}>
              <Button className="w-full sm:w-auto">Track Shipment</Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="secondary" className="w-full sm:w-auto">
                Go to My Parcels
              </Button>
            </Link>
            <Button
              variant="ghost"
              onClick={() => {
                setForm(INITIAL_FORM);
                setCreatedParcel(null);
              }}
            >
              Book Another
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/dashboard"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141516]/20 bg-[#F7F5EF] text-[#141516] transition hover:border-[#141516] hover:bg-white"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="font-display uppercase text-2xl font-bold tracking-tight text-[#141516] sm:text-3xl">
            Book a New Parcel
          </h1>
          <p className="text-sm text-[#141516]/65">
            Provide sender, recipient, and route details to generate a tracking ID.
          </p>
        </div>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {formError}
            </div>
          ) : null}

          <fieldset className="space-y-4">
            <legend className="flex items-center gap-2 text-sm font-semibold text-[#141516]">
              <User className="h-4 w-4 text-[#0a0b0c]" />
              Sender Details
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Sender Name"
                name="senderName"
                maxLength={VALIDATION_LIMITS.nameMax}
                value={form.senderName}
                onChange={(e) => updateField('senderName', e.target.value)}
                error={fieldErrors.senderName}
              />
              <Input
                label="Sender Phone"
                name="senderPhone"
                type="tel"
                placeholder="+91"
                maxLength={VALIDATION_LIMITS.phoneMax}
                value={form.senderPhone}
                onChange={(e) => updateField('senderPhone', e.target.value)}
                error={fieldErrors.senderPhone}
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-[#141516]/10 pt-6">
            <legend className="flex items-center gap-2 text-sm font-semibold text-[#141516]">
              <User className="h-4 w-4 text-[#0a0b0c]" />
              Recipient Details
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Recipient Name"
                name="recipientName"
                maxLength={VALIDATION_LIMITS.nameMax}
                value={form.recipientName}
                onChange={(e) => updateField('recipientName', e.target.value)}
                error={fieldErrors.recipientName}
              />
              <Input
                label="Recipient Phone"
                name="recipientPhone"
                type="tel"
                placeholder="+91"
                maxLength={VALIDATION_LIMITS.phoneMax}
                value={form.recipientPhone}
                onChange={(e) => updateField('recipientPhone', e.target.value)}
                error={fieldErrors.recipientPhone}
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-[#141516]/10 pt-6">
            <legend className="flex items-center gap-2 text-sm font-semibold text-[#141516]">
              <MapPin className="h-4 w-4 text-[#0a0b0c]" />
              Route & Weight
            </legend>
            <TextArea
              label="Pickup Address"
              name="pickupAddress"
              maxLength={VALIDATION_LIMITS.addressMax}
              rows={2}
              value={form.pickupAddress}
              onChange={(e) => updateField('pickupAddress', e.target.value)}
              error={fieldErrors.pickupAddress}
            />
            <TextArea
              label="Delivery Address"
              name="deliveryAddress"
              maxLength={VALIDATION_LIMITS.addressMax}
              rows={2}
              value={form.deliveryAddress}
              onChange={(e) => updateField('deliveryAddress', e.target.value)}
              error={fieldErrors.deliveryAddress}
            />
            <div className="max-w-xs">
              <Input
                label="Package Weight (kg)"
                name="weightKg"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max="999999.99"
                value={form.weightKg}
                onChange={(e) => updateField('weightKg', e.target.value)}
                error={fieldErrors.weightKg}
              />
            </div>
            <TextArea
              label="Description"
              name="description"
              maxLength={500}
              rows={2}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              error={fieldErrors.description}
            />
          </fieldset>

          <div className="flex flex-col-reverse items-stretch justify-end gap-2.5 border-t border-[#141516]/10 pt-6 sm:flex-row sm:items-center">
            <Link to="/dashboard">
              <Button variant="secondary" className="w-full sm:w-auto">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              size="lg"
              isLoading={mutation.isPending}
              className="w-full sm:w-auto"
            >
              <Package className="h-4 w-4" />
              Confirm Booking
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
