import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, FlatList } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { Users, MapPin, CalendarDays } from 'lucide-react-native';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import CategoryBadge from '../../components/CategoryBadge.jsx';

export default function FollowingScreen({ navigation }) {
  const [follows, setFollows] = useState([]);
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get('/follows').then((r) => { if (active) setFollows(r.data.data || []); }).catch(() => {}),
      api.get('/opportunities/following').then((r) => { if (active) setOpps(r.data.data || []); }).catch(() => {}),
    ]).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const unfollow = async (orgId) => {
    try {
      await api.delete(`/follows/${orgId}`);
      setFollows(follows.filter((f) => f.organization._id !== orgId));
    } catch (e) { /* ignore */ }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 16 }}>Following</Text>
      <Text style={{ fontSize: 15, color: '#475569', marginBottom: 24 }}>Opportunities from organizations you follow.</Text>

      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}>Organizations</Text>
        {follows.length ? (
          follows.map((f) => (
            <TouchableOpacity key={f.organization._id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 8 }} onPress={() => navigation.navigate('OrgProfile', { id: f.organization._id })}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F0F9FF', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={20} color="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a' }}>{f.organization.name}</Text>
                <Text style={{ fontSize: 13, color: '#475569' }}>{f.organization.description || ''}</Text>
              </View>
              <TouchableOpacity onPress={(e) => { e.stopPropagation(); unfollow(f.organization._id); }}>
                <Text style={{ color: '#dc2626', fontSize: 14, fontWeight: '600' }}>Unfollow</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        ) : (
          <View style={{ alignItems: 'center', padding: 24 }}>
            <Text style={{ color: '#475569', textAlign: 'center', marginBottom: 12 }}>Nothing here yet. Follow organizations to see their opportunities here.</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Organizations')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 12, backgroundColor: '#1E3A8A' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Find organizations</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}>Opportunities</Text>
        {opps.length ? (
          opps.map((opp) => (
            <TouchableOpacity key={opp._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }} onPress={() => navigation.navigate('OpportunityDetail', { id: opp._id })}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <CategoryBadge category={opp.category} />
                <Text style={{ fontSize: 11, color: '#94a3b8' }}>{opp.organization?.name}</Text>
              </View>
              <Text style={{ fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>{opp.title}</Text>
              <Text style={{ fontSize: 14, color: '#475569', marginBottom: 8 }}>{opp.description}</Text>
            </TouchableOpacity>
          ))
        ) : (
          <View style={{ alignItems: 'center', padding: 20 }}>
            <Text style={{ color: '#475569', textAlign: 'center', marginBottom: 12 }}>Nothing here yet. Follow organizations to see their opportunities here.</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Organizations')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 12, backgroundColor: '#1E3A8A' }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Find organizations</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}