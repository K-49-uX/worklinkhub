import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { useNavigation } from '@react-navigation/native';
import api from '../../api/axios.js';
import CategoryBadge from '../../components/CategoryBadge.jsx';
import { footerPages } from '../../content/publicPages.js';

export default function LandingScreen() {
  const navigation = useNavigation();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/public/summary').then((res) => { if (active) setSummary(res.data); }).catch(() => {}).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
      <View style={{ marginBottom: 32 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563EB', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>A place to find your next step</Text>
        <Text style={{ fontSize: 28, fontWeight: '800', color: '#0f172a', marginBottom: 12 }}>Your skills. Real opportunities.</Text>
        <Text style={{ fontSize: 16, color: '#475569', marginBottom: 24 }}>Find jobs, training, and volunteer roles shared by organizations in Kakuma.</Text>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
          <TouchableOpacity style={{ flex: 1, backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={() => navigation.navigate('Login')} accessibilityRole="button">
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Find opportunities</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ flex: 1, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={() => navigation.navigate('RegisterOrg')} accessibilityRole="button">
            <Text style={{ color: '#0f172a', fontSize: 16, fontWeight: '600' }}>Register your organization</Text>
          </TouchableOpacity>
        </View>
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 14, color: '#475569' }}>Made for people and organizations in Kakuma</Text>
        </View>
      </View>

      <View style={{ backgroundColor: '#EEF4FF', borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', padding: 20, marginBottom: 32 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563EB', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>About WorkLinkHub</Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: '#0f172a', marginBottom: 8 }}>A connection point for Kakuma</Text>
        <Text style={{ fontSize: 15, color: '#475569', lineHeight: 22, marginBottom: 16 }}>WorkLinkHub Kakuma helps people in the Kakuma community find jobs, training, and volunteer work. Many people here have real skills, such as tailoring, teaching, nursing, farming, and repairs. We put opportunities in one place, so you can see them and hear about new ones as soon as they are posted.</Text>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>Our promise</Text>
        <Text style={{ fontSize: 15, color: '#475569', lineHeight: 22, marginBottom: 16 }}>It is free for every resident. No one can ask you to pay to see or get an opportunity. Organizations are checked before they can post.</Text>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>For residents</Text>
        <Text style={{ fontSize: 14, color: '#475569', marginBottom: 12 }}>Explore opportunities, follow organizations, save roles, and receive updates.</Text>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>For organizations</Text>
        <Text style={{ fontSize: 14, color: '#475569' }}>Share open roles, manage interests, and build stronger community connections.</Text>
      </View>

      <View style={{ marginBottom: 32 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563EB', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Work is already happening</Text>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>Opportunities are growing in Kakuma</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ backgroundColor: '#EEF4FF', borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginTop: 8 }}>{summary?.opportunities ?? '—'}</Text>
            <Text style={{ fontSize: 14, color: '#475569' }}>Opportunities</Text>
          </View>
          <View style={{ backgroundColor: '#EEF4FF', borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginTop: 8 }}>{summary?.organizations ?? '—'}</Text>
            <Text style={{ fontSize: 14, color: '#475569' }}>Organizations</Text>
          </View>
          <View style={{ backgroundColor: '#EEF4FF', borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginTop: 8 }}>{summary?.residents ?? '—'}</Text>
            <Text style={{ fontSize: 14, color: '#475569' }}>Residents</Text>
          </View>
        </View>
      </View>

      <View style={{ marginBottom: 32 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563EB', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>A first look</Text>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>New opportunities</Text>
        <Text style={{ fontSize: 15, color: '#475569', marginBottom: 16 }}>A few of the latest ways to learn, work, and contribute.</Text>
        {summary?.latest?.length ? summary.latest.map((opp) => (
          <TouchableOpacity key={opp._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }} onPress={() => navigation.navigate('Login')} accessibilityRole="button">
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <CategoryBadge category={opp.category} />
              <Text style={{ fontSize: 11, color: '#94a3b8' }}>{opp.organization?.name}</Text>
            </View>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>{opp.title}</Text>
            <Text style={{ fontSize: 14, color: '#475569', marginBottom: 8 }}>{opp.description}</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Text style={{ fontSize: 13, color: '#475569' }}>{opp.location}</Text>
              {opp.deadline && <Text style={{ fontSize: 13, color: '#475569' }}>Apply by {new Date(opp.deadline).toLocaleDateString()}</Text>}
            </View>
          </TouchableOpacity>
        )) : <Text style={{ color: '#94a3b8', textAlign: 'center', marginTop: 20 }}>No opportunities available.</Text>}
      </View>

      <View style={{ backgroundColor: '#1E3A8A', borderRadius: 16, padding: 24, alignItems: 'center' }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#dcfce7', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Your next step can start today</Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 12 }}>There is room for your skills here.</Text>
        <TouchableOpacity style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16 }} onPress={() => navigation.navigate('Register')} accessibilityRole="button">
          <Text style={{ color: '#2563EB', fontSize: 16, fontWeight: '700' }}>Create your free account</Text>
        </TouchableOpacity>
      </View>
      <View style={{ backgroundColor: '#1E3A8A', marginHorizontal: -20, marginBottom: -20, marginTop: 32, paddingHorizontal: 20, paddingVertical: 20 }}>
        <Text style={{ color: '#dcfce7', fontSize: 16, fontWeight: '700', marginBottom: 8 }}>Learn more</Text>
        {footerPages.map(([label, page]) => (
          <TouchableOpacity key={page} onPress={() => navigation.navigate('Info', { page })} style={{ minHeight: 40, justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  </View>
  );
}
