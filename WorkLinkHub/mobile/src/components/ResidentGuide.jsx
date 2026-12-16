import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Text from './ThemedText.jsx';
import api from '../api/axios.js';
import { colors } from '../theme.js';

const TOUR_KEY = 'worklinkhub_welcome_tour_complete';
const SAFETY_KEY = 'worklinkhub_safety_banner_dismissed';
const TOUR_STEPS = [
  ['Find opportunities.', 'Jobs, training, and volunteer work, all in one place.'],
  ['Follow organizations.', 'Follow the ones you trust. Their new posts come to you.'],
  ['Never miss out.', 'You will get an alert as soon as something new is posted.'],
];

export default function ResidentGuide({ navigation }) {
  const [tourStep, setTourStep] = useState(null);
  const [showSafety, setShowSafety] = useState(false);
  const [checklist, setChecklist] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [tourComplete, safetyDismissed] = await Promise.all([
        AsyncStorage.getItem(TOUR_KEY),
        AsyncStorage.getItem(SAFETY_KEY),
      ]);
      if (!active) return;
      if (!tourComplete) setTourStep(0);
      setShowSafety(!safetyDismissed);
      try {
        const [profile, follows, bookmarks] = await Promise.all([
          api.get('/resident/profile'),
          api.get('/follows'),
          api.get('/bookmarks'),
        ]);
        if (active) {
          setChecklist({
            skills: Boolean(profile.data.profile?.skills?.length),
            follows: (follows.data.data || []).length >= 3,
            saved: (bookmarks.data.data || []).length > 0,
          });
        }
      } catch {
        if (active) setError('We could not load your getting-started checklist.');
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const finishTour = async () => {
    await AsyncStorage.setItem(TOUR_KEY, 'true');
    setTourStep(null);
  };
  const dismissSafety = async () => {
    await AsyncStorage.setItem(SAFETY_KEY, 'true');
    setShowSafety(false);
  };
  const tasks = [
    { key: 'skills', label: 'Add your skills', route: 'Profile' },
    { key: 'follows', label: 'Follow 3 organizations', route: 'Organizations' },
    { key: 'saved', label: 'Save an opportunity', route: 'Saved' },
  ];
  const completed = checklist ? tasks.filter((task) => checklist[task.key]).length : 0;

  return (
    <View>
      {showSafety && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, marginBottom: 12, borderRadius: 12, backgroundColor: colors.softBlue, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ flex: 1, color: colors.heading, fontSize: 14 }}>Stay safe. Never pay to get a job or training. If someone asks for money, press Report.</Text>
          <TouchableOpacity accessibilityLabel="Dismiss safety message" onPress={dismissSafety}><Text style={{ color: colors.brand, fontWeight: '700' }}>×</Text></TouchableOpacity>
        </View>
      )}
      <View style={{ padding: 16, marginBottom: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paleBlue }}>
        <Text style={{ color: colors.heading, fontSize: 18, fontWeight: '700' }}>{completed === 3 ? 'You are all set. Good luck!' : 'Get started'}</Text>
        {checklist ? tasks.map((task) => (
          <TouchableOpacity key={task.key} onPress={() => !checklist[task.key] && navigation.navigate(task.route)} disabled={checklist[task.key]} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: checklist[task.key] ? colors.success : colors.muted, fontWeight: '700' }}>{checklist[task.key] ? '✓' : '○'}</Text>
            <Text style={{ color: checklist[task.key] ? colors.muted : colors.brand }}>{task.label}</Text>
          </TouchableOpacity>
        )) : error ? <Text style={{ color: colors.danger }}>{error}</Text> : <ActivityIndicator color={colors.brand} />}
      </View>
      <Modal visible={tourStep !== null} transparent animationType="fade" onRequestClose={finishTour}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(15,23,42,.58)' }}>
          <View style={{ padding: 24, borderRadius: 20, backgroundColor: colors.white }}>
            <Text style={{ color: colors.brand, fontWeight: '700' }}>WELCOME TO WORKLINKHUB</Text>
            <Text style={{ color: colors.heading, fontSize: 24, fontWeight: '700', marginTop: 12 }}>{tourStep !== null ? TOUR_STEPS[tourStep][0] : ''}</Text>
            <Text style={{ color: colors.body, fontSize: 15, lineHeight: 22, marginTop: 8 }}>{tourStep !== null ? TOUR_STEPS[tourStep][1] : ''}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
              <TouchableOpacity onPress={finishTour}><Text style={{ color: colors.body }}>Skip</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => tourStep === TOUR_STEPS.length - 1 ? finishTour() : setTourStep(tourStep + 1)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, backgroundColor: colors.button, borderRadius: 12 }}>
                <Text style={{ color: colors.white, fontWeight: '700' }}>{tourStep === TOUR_STEPS.length - 1 ? 'Get started' : 'Next'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
