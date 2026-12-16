import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import api from '../../api/axios.js';
import OrgPaymentsScreen from './OrgPaymentsScreen.jsx';

jest.mock('../../api/axios.js', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

jest.mock('lucide-react-native', () => ({
  CreditCard: () => null,
  Plus: () => null,
}));

const plans = [
  { _id: 'plan-standard', name: 'Standard', price: 50, durationDays: 30, maxActivePosts: 15 },
];

describe('organization payments', () => {
  beforeEach(() => {
    api.get.mockImplementation((path) => {
      if (path === '/plans') return Promise.resolve({ data: plans });
      return Promise.resolve({ data: { data: [] } });
    });
    api.post.mockResolvedValue({
      data: {
        _id: 'payment-1',
        plan: 'plan-standard',
        amount: 50,
        reference: 'TXN-123',
        status: 'pending',
        createdAt: '2026-11-17T00:00:00.000Z',
      },
    });
  });

  it('submits the selected plan and trimmed payment reference', async () => {
    const screen = render(<OrgPaymentsScreen />);

    await screen.findByText('Payments');
    fireEvent.press(screen.getByTestId('request-payment-button'));
    fireEvent.press(screen.getByText('Standard — $50'));
    fireEvent.changeText(screen.getByPlaceholderText('Transaction reference'), ' TXN-123 ');
    fireEvent.press(screen.getByText('Submit request'));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/organization/payments', {
        planId: 'plan-standard',
        reference: 'TXN-123',
      });
    });
    expect(await screen.findByText('TXN-123')).toBeTruthy();
  });
});
