import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert, TextInput, Modal } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { BriefcaseBusiness, CreditCard } from 'lucide-react-native';
import api from '../../api/axios.js';

const STATUS_COLORS = {
  pending: '#f59e0b',
  active: '#16a34a',
  suspended: '#dc2626',
  rejected: '#475569',
};

export default function AdminOrganizationsScreen() {
  const [orgs, setOrgs] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [subscriptionOrg, setSubscriptionOrg] = useState(null);
  const [planId, setPlanId] = useState('');
  const [extraDays, setExtraDays] = useState('0');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/admin/organizations', { params: { page: 1, limit: 20 } })
      .then((res) => { if (active) setOrgs(res.data.data || []); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    api.get('/plans')
      .then((res) => { if (active) setPlans(res.data); })
      .catch(() => Alert.alert('Error', 'Could not load subscription plans.'));
    return () => { active = false; };
  }, []);

  const filtered = orgs.filter((o) => {
    const matchesQuery = o.name.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = !statusFilter || o.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const changeStatus = async (orgId, newStatus) => {
    try {
      await api.patch(`/admin/organizations/${orgId}/status`, { status: newStatus });
      setOrgs((currentOrgs) => currentOrgs.map((o) => o._id === orgId ? { ...o, status: newStatus } : o));
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Could not update organization status.');
    }
  };

  const chooseStatus = (org) => {
    Alert.alert('Change organization status', org.name, [
      { text: 'Cancel', style: 'cancel' },
      ...['active', 'suspended', 'rejected']
        .filter((status) => status !== org.status)
        .map((status) => ({
          text: status.charAt(0).toUpperCase() + status.slice(1),
          onPress: () => changeStatus(org._id, status),
        })),
    ]);
  };

  const openSubscription = (org) => {
    setSubscriptionOrg(org);
    setPlanId(org.plan?._id || '');
    setExtraDays('0');
  };

  const saveSubscription = async () => {
    if (!subscriptionOrg || !planId) {
      Alert.alert('Select a plan', 'Choose a plan before saving.');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch(`/admin/organizations/${subscriptionOrg._id}/subscription`, {
        planId,
        extraDays: Number(extraDays) || 0,
      });
      const selectedPlan = plans.find((plan) => plan._id === planId);
      setOrgs((currentOrgs) => currentOrgs.map((org) => (
        org._id === subscriptionOrg._id
          ? { ...org, status: data.status, plan: selectedPlan, subscriptionExpiry: data.subscriptionExpiry }
          : org
      )));
      setSubscriptionOrg(null);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Could not update the subscription.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a' }}>Organizations</Text>
        <Text style={{ fontSize: 15, color: '#475569', marginTop: 8 }}>Manage organization accounts and subscriptions.</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <TextInput style={{ flex: 1, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#0f172a' }} value={query} onChangeText={setQuery} placeholder="Search organizations…" />
        <TouchableOpacity style={{ backgroundColor: '#f1f5f9', borderRadius: 10, padding: 10 }} onPress={() => setStatusFilter('')}>
          <Text style={{ fontSize: 14, color: '#475569', fontWeight: '600' }}>All</Text>
        </TouchableOpacity>
        {['pending', 'active', 'suspended', 'rejected'].map((st) => (
          <TouchableOpacity key={st} style={{ backgroundColor: statusFilter === st ? '#1E3A8A' : '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: statusFilter === st ? '#1E3A8A' : '#e2e8f0' }} onPress={() => setStatusFilter(st)}>
            <Text style={{ fontSize: 13, color: statusFilter === st ? '#fff' : '#475569', fontWeight: '600' }}>{st}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtered.length ? (
        filtered.map((org) => (
          <View key={org._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
                  <BriefcaseBusiness size={20} color="#2563EB" />
                </View>
                <View>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>{org.name}</Text>
                  <Text style={{ fontSize: 13, color: '#475569' }}>{org.contactEmail || 'No contact email'}</Text>
                </View>
              </View>
              <Text style={{ fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: STATUS_COLORS[org.status] + '22', color: STATUS_COLORS[org.status] }}>{org.status}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity style={{ flex: 1, backgroundColor: '#f1f5f9', borderRadius: 10, padding: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={() => chooseStatus(org)} accessibilityRole="button">
                <Text style={{ fontSize: 13, color: '#475569', fontWeight: '600' }}>Change status</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, backgroundColor: '#F0F9FF', borderRadius: 10, padding: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={() => openSubscription(org)} accessibilityRole="button">
                <CreditCard size={15} color="#2563EB" />
                <Text style={{ color: '#2563EB', fontSize: 13, fontWeight: '600', marginLeft: 6 }}>Plan</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      ) : (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ color: '#94a3b8', textAlign: 'center' }}>No organizations found.</Text>
        </View>
      )}
      <Modal visible={Boolean(subscriptionOrg)} transparent animationType="slide" onRequestClose={() => setSubscriptionOrg(null)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(15, 23, 42, 0.45)' }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 20 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#0f172a', marginBottom: 8 }}>Set subscription</Text>
            <Text style={{ fontSize: 14, color: '#475569', marginBottom: 16 }}>{subscriptionOrg?.name}</Text>
            {plans.map((plan) => (
              <TouchableOpacity
                key={plan._id}
                onPress={() => setPlanId(plan._id)}
                accessibilityRole="button"
                accessibilityState={{ selected: planId === plan._id }}
                style={{ padding: 12, borderWidth: 1, borderColor: planId === plan._id ? '#2563EB' : '#e2e8f0', borderRadius: 10, marginBottom: 8, backgroundColor: planId === plan._id ? '#EFF6FF' : '#fff' }}
              >
                <Text style={{ fontWeight: '700', color: '#0f172a' }}>{plan.name} — {plan.price}</Text>
                <Text style={{ color: '#475569', fontSize: 12 }}>{plan.durationDays} days</Text>
              </TouchableOpacity>
            ))}
            <Text style={{ color: '#475569', fontSize: 13, fontWeight: '600', marginTop: 8, marginBottom: 6 }}>Extra days</Text>
            <TextInput
              value={extraDays}
              onChangeText={setExtraDays}
              keyboardType="number-pad"
              style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, marginBottom: 16, color: '#0f172a' }}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => setSubscriptionOrg(null)} disabled={saving} style={{ flex: 1, padding: 13, alignItems: 'center', borderRadius: 10, backgroundColor: '#e2e8f0' }}>
                <Text style={{ color: '#475569', fontWeight: '700' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveSubscription} disabled={saving} style={{ flex: 1, padding: 13, alignItems: 'center', borderRadius: 10, backgroundColor: '#1E3A8A', opacity: saving ? 0.6 : 1 }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>{saving ? 'Saving…' : 'Save plan'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}