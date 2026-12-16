import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import ProfileScreen from './ProfileScreen.jsx';

jest.mock('../../api/axios.js', () => ({
  get: jest.fn(),
  put: jest.fn(),
}));

jest.mock('../../context/AuthContext.jsx', () => ({
  useAuth: jest.fn(),
}));

jest.mock('lucide-react-native', () => ({
  User: () => null,
  Save: () => null,
}));

const profileResponse = {
  data: {
    user: { name: 'Resident One' },
    profile: {
      skills: ['Cooking'],
      languages: ['English'],
      bio: 'Community volunteer',
      phone: '555-0100',
    },
  },
};

describe('resident profile', () => {
  const updateUser = jest.fn();

  beforeEach(() => {
    api.get.mockResolvedValue(profileResponse);
    api.put.mockResolvedValue({ data: { user: { name: 'Updated Resident' } } });
    updateUser.mockResolvedValue({});
    useAuth.mockReturnValue({ user: { name: 'Resident One' }, updateUser });
  });

  it('saves profile changes and synchronizes the account name', async () => {
    const screen = render(<ProfileScreen />);

    const nameInput = await waitFor(() => screen.getByTestId('profile-name-input'));
    fireEvent.changeText(nameInput, 'Updated Resident');
    fireEvent.press(screen.getByText('Save changes'));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/resident/profile', {
        name: 'Updated Resident',
        skills: ['Cooking'],
        languages: ['English'],
        bio: 'Community volunteer',
        phone: '555-0100',
      });
      expect(updateUser).toHaveBeenCalledWith({ name: 'Updated Resident' });
    });
  });

  it('shows a load error and retries the profile request', async () => {
    api.get
      .mockRejectedValueOnce({ response: { data: { message: 'Network unavailable' } } })
      .mockResolvedValueOnce(profileResponse);

    const screen = render(<ProfileScreen />);

    expect(await screen.findByText('Network unavailable')).toBeTruthy();
    fireEvent.press(screen.getByText('Retry'));
    expect(await screen.findByTestId('profile-name-input')).toBeTruthy();
    expect(api.get).toHaveBeenCalledTimes(2);
  });
});
