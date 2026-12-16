import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import api from '../../api/axios.js';
import OrgOpportunitiesScreen from './OrgOpportunitiesScreen.jsx';

jest.mock('../../api/axios.js', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
}));

jest.mock('lucide-react-native', () => ({
  Plus: () => null,
  Trash2: () => null,
  Edit3: () => null,
  Play: () => null,
  Pause: () => null,
  Users: () => null,
  X: () => null,
}));

const opportunity = {
  _id: 'opportunity-1',
  title: 'Community Garden Helper',
  category: 'volunteer',
  description: 'Help maintain the community garden.',
  status: 'open',
};

describe('organization opportunities', () => {
  beforeEach(() => {
    api.get.mockImplementation((path) => {
      if (path === '/organization/opportunities') {
        return Promise.resolve({ data: { data: [opportunity] } });
      }
      if (path === '/organization/opportunities/opportunity-1/interested') {
        return Promise.resolve({
          data: {
            data: [{
              _id: 'resident-1',
              name: 'Amina Resident',
              email: 'amina@example.test',
              profile: {
                phone: '555-0101',
                skills: ['Gardening'],
                languages: ['English', 'Swahili'],
                bio: 'Experienced gardener.',
              },
            }],
          },
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${path}`));
    });
  });

  it('loads interested residents and their profile details for an opportunity', async () => {
    const screen = render(<OrgOpportunitiesScreen />);

    expect(api.get).toHaveBeenCalledWith('/organization/opportunities', { params: { page: 1, limit: 20 } });
    await act(async () => {
      await api.get.mock.results[0].value;
      await Promise.resolve();
    });
    expect(screen.getByText('Community Garden Helper')).toBeTruthy();
    fireEvent.press(screen.getByText('Interested residents'));
    await act(async () => {
      await api.get.mock.results[1].value;
      await Promise.resolve();
    });
    expect(screen.getByText('Amina Resident')).toBeTruthy();
    expect(screen.getByText('amina@example.test')).toBeTruthy();
    expect(screen.getByText('Skills: Gardening')).toBeTruthy();
    expect(screen.getByText('Languages: English, Swahili')).toBeTruthy();
    expect(screen.getByText('Experienced gardener.')).toBeTruthy();
  });
});
