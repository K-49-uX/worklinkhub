import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert, TextInput } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { Users } from 'lucide-react-native';
import api from '../../api/axios.js';

const STATUS_COLORS = {
  active: '#16a34a',
  suspended: '#dc2626',
};

export default function AdminUsersScreen() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/admin/users', { params: { page: 1, limit: 20 } })
      .then((res) => { if (active) setUsers(res.data.data || []); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = users.filter((u) => {
    const matchesQuery = u.name.toLowerCase().includes(query.toLowerCase()) || String(u.email || u.phone || '').toLowerCase().includes(query.toLowerCase());
    const matchesStatus = !statusFilter || u.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const changeStatus = async (userId, newStatus) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      setUsers((currentUsers) => currentUsers.map((u) => u._id === userId ? { ...u, status: newStatus } : u));
    } catch (e) { Alert.alert('Error', 'Could not update user status.'); }
  };

  const deleteUser = (userId, name) => {
    Alert.alert('Delete user', `Are you sure you want to delete ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/users/${userId}`);
            setUsers((currentUsers) => currentUsers.filter((u) => u._id !== userId));
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Could not delete user.');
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
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 8 }}>Residents</Text>
        <Text style={{ fontSize: 15, color: '#475569' }}>Manage resident accounts.</Text>
      </View>

      <View style={{ marginBottom: 16 }}>
        <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#0f172a' }} value={query} onChangeText={setQuery} placeholder="Search residents…" />
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <TouchableOpacity style={{ backgroundColor: statusFilter === '' ? '#1E3A8A' : '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: statusFilter === '' ? '#1E3A8A' : '#e2e8f0' }} onPress={() => setStatusFilter('')}>
          <Text style={{ fontSize: 13, color: statusFilter === '' ? '#fff' : '#475569', fontWeight: '600' }}>All</Text>
        </TouchableOpacity>
        {['active', 'suspended'].map((st) => (
          <TouchableOpacity key={st} style={{ backgroundColor: statusFilter === st ? '#1E3A8A' : '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: statusFilter === st ? '#1E3A8A' : '#e2e8f0' }} onPress={() => setStatusFilter(st)}>
            <Text style={{ fontSize: 13, color: statusFilter === st ? '#fff' : '#475569', fontWeight: '600' }}>{st}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtered.length ? (
        filtered.map((user) => (
          <View key={user._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={20} color="#2563EB" />
                </View>
                <View>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>{user.name}</Text>
                  <Text style={{ fontSize: 13, color: '#475569' }}>{user.email || user.phone}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: STATUS_COLORS[user.status] + '22', color: STATUS_COLORS[user.status] }}>{user.status}</Text>
                <TouchableOpacity style={{ padding: 8 }} onPress={() => changeStatus(user._id, user.status === 'active' ? 'suspended' : 'active')}>
                  <Text style={{ color: user.status === 'active' ? '#dc2626' : '#16a34a', fontSize: 13, fontWeight: '600' }}>{user.status === 'active' ? 'Suspend' : 'Activate'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={{ padding: 8 }} onPress={() => deleteUser(user._id, user.name)}>
                  <Text style={{ color: '#475569', fontSize: 13, fontWeight: '600' }}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))
      ) : (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ color: '#94a3b8', textAlign: 'center' }}>No residents found.</Text>
        </View>
      )}
    </ScrollView>
  );
}
