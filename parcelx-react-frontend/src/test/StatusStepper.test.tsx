import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusStepper } from '../components/parcels/StatusStepper';

describe('StatusStepper', () => {
  it('marks the active step with aria-current="step"', () => {
    render(<StatusStepper status="IN_TRANSIT" />);
    const currentItem = screen.getByText('In Transit').closest('li');
    expect(currentItem).toHaveAttribute('aria-current', 'step');
  });

  it('renders cancelled alert instead of progress steps', () => {
    render(<StatusStepper status="CANCELLED" />);
    expect(screen.getByText('Shipment Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Parcel delivery progress' })).not.toBeInTheDocument();
  });
});
