import { useEffect, useState } from 'react';
import { Alert, View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { BriefcaseBusiness, Users, HeartHandshake, Clock } from 'lucide-react-native';
import api from '../../api/axios.js';
import OrganizationStatus from '../../components/OrganizationStatus.jsx';

export default function OrgDashboardScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get('/organization/stats'),
      api.get('/organization/opportunities', { params: { page: 1, limit: 4 } }),
      api.get('/organization/me'),
    ])
      .then(([statsRes, opportunitiesRes, organizationRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setOpps(opportunitiesRes.data.data || []);
        setOrganization(organizationRes.data);
      })
      .catch((error) => Alert.alert('Something went wrong', error.response?.data?.message || 'Please try again.'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 4 }}>Dashboard</Text>
        <Text style={{ fontSize: 15, color: '#475569' }}>Manage your organization's opportunities.</Text>
      </View>
      <OrganizationStatus organization={organization} opportunityCount={opps.length} />

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <Users size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>{stats?.followers ?? '—'}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Followers</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <BriefcaseBusiness size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>{stats?.activePosts ?? '—'}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Active posts</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <HeartHandshake size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>{stats?.totalInterests ?? '—'}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Total interests</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <Clock size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>{stats?.daysLeft ?? '—'}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Days left</Text>
        </View>
      </View>

      <TouchableOpacity style={{ backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', marginBottom: 24 }} onPress={() => navigation.navigate('OrgOpportunities')} accessibilityRole="button">
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', marginLeft: 6 }}>Create opportunity</Text>
      </TouchableOpacity>

      <Text style={{ fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}>Recent opportunities</Text>
      {opps.length ? (
        opps.map((opp) => (
          <TouchableOpacity key={opp._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }} onPress={() => navigation.navigate('OrgOpportunities')} accessibilityRole="button">
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#dcfce7', color: '#166534' }}>{opp.category}</Text>
              <Text style={{ fontSize: 11, color: '#94a3b8' }}>{opp.status}</Text>
            </View>
            <Text style={{ fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>{opp.title}</Text>
            <Text style={{ fontSize: 14, color: '#475569', marginBottom: 8 }}>{opp.description}</Text>
          </TouchableOpacity>
        ))
      ) : <Text style={{ color: '#94a3b8', textAlign: 'center', marginTop: 20 }}>No opportunities yet.</Text>}
    </ScrollView>
  );
}