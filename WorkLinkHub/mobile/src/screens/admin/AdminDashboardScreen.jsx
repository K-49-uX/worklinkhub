import { useEffect, useState } from 'react';
import { View, ScrollView, StatusBar, ActivityIndicator, TouchableOpacity } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { Users, BriefcaseBusiness, CreditCard, TrendingUp } from 'lucide-react-native';
import api from '../../api/axios.js';

export default function AdminDashboardScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/admin/stats').then((res) => { if (active) setStats(res.data); }).catch(() => {}).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 24 }}>Admin Dashboard</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
        {[
          ['Organizations', 'AdminOrganizations'],
          ['Users', 'AdminUsers'],
          ['Payments', 'AdminPayments'],
          ['Opportunities', 'AdminOpportunities'],
        ].map(([label, route]) => (
          <TouchableOpacity
            key={route}
            onPress={() => navigation.navigate(route)}
            accessibilityRole="button"
            style={{ minWidth: '47%', flexGrow: 1, padding: 13, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center' }}
          >
            <Text style={{ color: '#2563EB', fontWeight: '600' }}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <Users size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>{stats?.residents ?? '—'}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Residents</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <BriefcaseBusiness size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>{stats?.organizations?.active ?? stats?.organizations ?? '—'}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Organizations</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <TrendingUp size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>{stats?.activeOpportunities ?? '—'}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Active opportunities</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#EEF4FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
          <CreditCard size={20} color="#2563EB" style={{ marginBottom: 8 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a' }}>${stats?.confirmedRevenue ?? 0}</Text>
          <Text style={{ fontSize: 13, color: '#475569' }}>Confirmed revenue</Text>
        </View>
      </View>

      <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#e2e8f0' }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 16 }}>Registrations per day</Text>
        {stats?.registrationsPerDay?.map((day) => (
          <View key={day.date} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#f1f5f9' }}>
            <Text style={{ fontSize: 13, color: '#475569' }}>{day.date}</Text>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}>{day.count}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}