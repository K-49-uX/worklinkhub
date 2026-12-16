import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert, TextInput } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { BriefcaseBusiness, Trash2 } from 'lucide-react-native';
import api from '../../api/axios.js';

const STATUS_COLORS = {
  open: '#16a34a',
  closed: '#dc2626',
  removed: '#475569',
};

export default function AdminOpportunitiesScreen() {
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/admin/opportunities', { params: { page: 1, limit: 20 } })
      .then((res) => { if (active) setOpps(res.data.data || []); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = opps.filter((o) => {
    const matchesQuery = o.title.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = !statusFilter || o.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const removeOpp = (id) => {
    Alert.alert('Remove opportunity', 'Are you sure you want to remove this opportunity?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.patch(`/admin/opportunities/${id}/remove`);
            setOpps((currentOpps) => currentOpps.filter((o) => o._id !== id));
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Could not remove opportunity.');
          }
        },
      },
    ]);
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 8 }}>Opportunities</Text>
        <Text style={{ fontSize: 15, color: '#475569' }}>Manage all opportunities across organizations.</Text>
      </View>

      <View style={{ marginBottom: 16 }}>
        <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#0f172a' }} value={query} onChangeText={setQuery} placeholder="Search opportunities…" />
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <TouchableOpacity style={{ backgroundColor: statusFilter === '' ? '#1E3A8A' : '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: statusFilter === '' ? '#1E3A8A' : '#e2e8f0' }} onPress={() => setStatusFilter('')}>
          <Text style={{ fontSize: 13, color: statusFilter === '' ? '#fff' : '#475569', fontWeight: '600' }}>All</Text>
        </TouchableOpacity>
        {['open', 'closed', 'removed'].map((st) => (
          <TouchableOpacity key={st} style={{ backgroundColor: statusFilter === st ? '#1E3A8A' : '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: statusFilter === st ? '#1E3A8A' : '#e2e8f0' }} onPress={() => setStatusFilter(st)}>
            <Text style={{ fontSize: 13, color: statusFilter === st ? '#fff' : '#475569', fontWeight: '600' }}>{st}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtered.length ? (
        filtered.map((opp) => (
          <View key={opp._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#dcfce7', color: '#166534' }}>{opp.category}</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: STATUS_COLORS[opp.status] + '22', color: STATUS_COLORS[opp.status] }}>{opp.status}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
                <BriefcaseBusiness size={18} color="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>{opp.title}</Text>
                <Text style={{ fontSize: 13, color: '#475569' }}>{opp.organization?.name || 'Unknown org'}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 14, color: '#475569', marginBottom: 12 }}>{opp.description}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity style={{ padding: 10, backgroundColor: '#fef2f2', borderRadius: 10 }} onPress={() => removeOpp(opp._id)} accessibilityRole="button" accessibilityLabel="Remove opportunity">
                <Trash2 size={16} color="#dc2626" />
              </TouchableOpacity>
            </View>
          </View>
        ))
      ) : (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ color: '#94a3b8', textAlign: 'center' }}>No opportunities found.</Text>
        </View>
      )}
    </ScrollView>
  );
}