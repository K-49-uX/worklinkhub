import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import api from '../../api/axios.js';
import AdminPaymentsScreen from './AdminPaymentsScreen.jsx';

jest.mock('../../api/axios.js', () => ({
  get: jest.fn(),
  patch: jest.fn(),
}));

jest.mock('lucide-react-native', () => ({
  CreditCard: () => null,
  Check: () => null,
  X: () => null,
  Clock: () => null,
}));

const pendingPayment = {
  _id: 'payment-1',
  organization: { name: 'Community Organization' },
  plan: { name: 'Standard' },
  reference: 'TXN-123',
  status: 'pending',
  amount: 50,
  createdAt: '2026-11-17T00:00:00.000Z',
};

describe('admin payments', () => {
  beforeEach(() => {
    api.get
      .mockResolvedValueOnce({
        data: { data: [pendingPayment], page: 1, pages: 1, total: 1 },
      })
      .mockResolvedValueOnce({
        data: {
          data: [{ ...pendingPayment, status: 'confirmed' }],
          page: 1,
          pages: 1,
          total: 1,
        },
      });
    api.patch.mockResolvedValue({ data: { payment: { ...pendingPayment, status: 'confirmed' } } });
  });

  it('confirms a pending payment and refreshes its status', async () => {
    const screen = render(<AdminPaymentsScreen />);

    await act(async () => {
      await api.get.mock.results[0].value;
      await Promise.resolve();
    });
    fireEvent.press(screen.getByText('Confirm'));

    await act(async () => {
      await api.patch.mock.results[0].value;
      await Promise.resolve();
      await Promise.resolve();
    });
    await act(async () => {
      await api.get.mock.results[1].value;
      await Promise.resolve();
    });

    expect(api.patch).toHaveBeenCalledWith('/admin/payments/payment-1/confirm');
    expect(screen.getAllByText('confirmed')).toHaveLength(2);
  });
});
