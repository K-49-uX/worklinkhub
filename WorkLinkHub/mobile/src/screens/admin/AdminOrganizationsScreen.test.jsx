import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import api from '../../api/axios.js';
import AdminOrganizationsScreen from './AdminOrganizationsScreen.jsx';

jest.mock('../../api/axios.js', () => ({
  get: jest.fn(),
  patch: jest.fn(),
}));

jest.mock('lucide-react-native', () => ({
  BriefcaseBusiness: () => null,
  CreditCard: () => null,
}));

const plans = [
  { _id: 'plan-standard', name: 'Standard', price: 50, durationDays: 30, maxActivePosts: 15 },
];

const organizations = {
  data: {
    data: [{
      _id: 'organization-1',
      name: 'Community Organization',
      contactEmail: 'contact@example.test',
      status: 'pending',
      plan: null,
    }],
  },
};

describe('admin organization subscriptions', () => {
  beforeEach(() => {
    api.get.mockImplementation((path) => (
      path === '/plans' ? Promise.resolve({ data: plans }) : Promise.resolve(organizations)
    ));
    api.patch.mockResolvedValue({
      data: {
        status: 'active',
        subscriptionExpiry: '2026-12-17T00:00:00.000Z',
      },
    });
  });

  it('assigns the selected plan and updates the organization status', async () => {
    const screen = render(<AdminOrganizationsScreen />);

    await act(async () => {
      await Promise.all(api.get.mock.results.map((result) => result.value));
      await Promise.resolve();
    });
    fireEvent.press(screen.getByText('Plan'));
    fireEvent.press(screen.getByText('Standard — 50'));
    fireEvent.press(screen.getByText('Save plan'));

    await act(async () => {
      await api.patch.mock.results[0].value;
      await Promise.resolve();
    });

    expect(api.patch).toHaveBeenCalledWith(
      '/admin/organizations/organization-1/subscription',
      { planId: 'plan-standard', extraDays: 0 },
    );
    expect(screen.getAllByText('active')).toHaveLength(2);
  });
});
