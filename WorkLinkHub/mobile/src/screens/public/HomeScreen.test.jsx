import React from 'react';
import { render } from '@testing-library/react-native';
import api from '../../api/axios.js';
import LandingScreen from './HomeScreen.jsx';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));

jest.mock('../../api/axios.js', () => ({
  get: jest.fn(),
}));

jest.mock('lucide-react-native', () => ({
  Sparkles: () => null,
  ArrowRight: () => null,
  ArrowUpRight: () => null,
  BriefcaseBusiness: () => null,
  Landmark: () => null,
  Users: () => null,
}));

describe('public landing screen', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({
      data: { opportunities: 0, organizations: 0, residents: 0, latest: [] },
    });
  });

  it('renders the community badge letter as text', async () => {
    const screen = render(<LandingScreen />);

    expect(await screen.findByText('W')).toBeTruthy();
  });
});
