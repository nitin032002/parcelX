import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import { TrackingPage } from '../pages/TrackingPage';

function renderTrackingRoute(initialEntry: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/track" element={<TrackingPage />} />
            <Route path="/track/:trackingNumber" element={<TrackingPage />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('TrackingPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes lowercase tracking IDs and renders status history', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          trackingNumber: 'PX1234567890ABCDEFGH',
          status: 'IN_TRANSIT',
          createdAt: '2026-12-20T10:00:00Z',
          updatedAt: '2026-12-21T12:30:00Z',
          senderName: 'Customer',
          senderPhone: '5550100',
          recipientName: 'Recipient',
          recipientPhone: '5550101',
          pickupAddress: '100 Sender Street',
          deliveryAddress: '200 Recipient Avenue',
          weightKg: 0.5,
          description: 'Documents',
          customerEmail: 'customer@example.com',
          assignedCourierEmail: 'agent@example.com',
          statusHistory: [
            { status: 'BOOKED', changedAt: '2026-12-20T10:00:00Z', actorRole: 'CUSTOMER', note: null },
            { status: 'PICKED_UP', changedAt: '2026-12-20T14:00:00Z', actorRole: 'COURIER', note: null },
            { status: 'IN_TRANSIT', changedAt: '2026-12-21T12:30:00Z', actorRole: 'COURIER', note: 'At sorting hub' },
          ],
          assignmentHistory: [
            { deliveryAgentEmail: 'agent@example.com', assignedByEmail: 'admin@example.com', assignedAt: '2026-12-20T11:00:00Z' },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderTrackingRoute('/track/px1234567890abcdefgh');

    expect(await screen.findByText('PX1234567890ABCDEFGH')).toBeInTheDocument();
    expect(screen.getByText('Latest')).toBeInTheDocument();
    expect(screen.getByText('Customer')).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/parcels/PX1234567890ABCDEFGH',
      expect.anything(),
    );
  });

  it('shows friendly not-found state on 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: 404,
          error: 'Not Found',
          message: 'Parcel not found',
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderTrackingRoute('/track/PXMISSING');

    expect(await screen.findByText('Parcel not found')).toBeInTheDocument();
    expect(screen.getByText(/PXMISSING/)).toBeInTheDocument();
  });
});
