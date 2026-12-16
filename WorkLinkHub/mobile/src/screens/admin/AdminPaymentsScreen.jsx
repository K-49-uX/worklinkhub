import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert, TextInput } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { CreditCard, Check, X, Clock } from 'lucide-react-native';
import api from '../../api/axios.js';

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#16a34a',
  rejected: '#dc2626',
};

export default function AdminPaymentsScreen() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [updatingPaymentId, setUpdatingPaymentId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    api.get('/admin/payments', {
      params: {
        page,
        limit: 10,
        q: debouncedQuery || undefined,
        status: statusFilter || undefined,
      },
    })
      .then((res) => {
        if (!active) return;
        setPayments(res.data.data || []);
        setPages(res.data.pages || 1);
        setTotal(res.data.total || 0);
      })
      .catch((e) => {
        if (active) setLoadError(e.response?.data?.message || 'Could not load payments.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, debouncedQuery, statusFilter, reloadKey]);

  const updatePayment = async (paymentId, newStatus) => {
    setUpdatingPaymentId(paymentId);
    try {
      const endpoint = newStatus === 'confirmed' ? '/confirm' : '/reject';
      await api.patch(`/admin/payments/${paymentId}${endpoint}`);
      setReloadKey((key) => key + 1);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Could not update payment status.');
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 8 }}>Payments</Text>
        <Text style={{ fontSize: 15, color: '#475569' }}>Review and confirm organization payments.</Text>
      </View>

      <View style={{ marginBottom: 16 }}>
        <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#0f172a' }} value={query} onChangeText={(value) => { setQuery(value); setPage(1); }} placeholder="Search payments…" />
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <TouchableOpacity style={{ backgroundColor: statusFilter === '' ? '#1E3A8A' : '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: statusFilter === '' ? '#1E3A8A' : '#e2e8f0' }} onPress={() => { setStatusFilter(''); setPage(1); }}>
          <Text style={{ fontSize: 13, color: statusFilter === '' ? '#fff' : '#475569', fontWeight: '600' }}>All</Text>
        </TouchableOpacity>
        {['pending', 'confirmed', 'rejected'].map((st) => (
          <TouchableOpacity key={st} style={{ backgroundColor: statusFilter === st ? '#1E3A8A' : '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: statusFilter === st ? '#1E3A8A' : '#e2e8f0' }} onPress={() => { setStatusFilter(st); setPage(1); }}>
            <Text style={{ fontSize: 13, color: statusFilter === st ? '#fff' : '#475569', fontWeight: '600' }}>{st}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loadError ? (
        <View style={{ alignItems: 'center', padding: 24 }}>
          <Text style={{ color: '#dc2626', textAlign: 'center', marginBottom: 12 }}>{loadError}</Text>
          <TouchableOpacity onPress={() => setReloadKey((key) => key + 1)} style={{ backgroundColor: '#1E3A8A', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : payments.length ? (
        payments.map((p) => (
          <View key={p._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={20} color="#2563EB" />
                </View>
                <View>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>{p.organization?.name || 'Unknown org'}</Text>
                  <Text style={{ fontSize: 13, color: '#475569' }}>{p.plan?.name || 'Plan'} — {p.reference || 'No reference'}</Text>
                </View>
              </View>
              <Text style={{ fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: (STATUS_COLORS[p.status] || '#475569') + '22', color: STATUS_COLORS[p.status] || '#475569' }}>{p.status}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Clock size={14} color="#94a3b8" />
                <Text style={{ fontSize: 13, color: '#475569', marginLeft: 4 }}>{new Date(p.createdAt).toLocaleDateString()}</Text>
              </View>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#0f172a' }}>{p.amount}</Text>
            </View>
            {p.status === 'pending' && (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <TouchableOpacity disabled={Boolean(updatingPaymentId)} style={{ flex: 1, backgroundColor: '#dcfce7', borderRadius: 10, padding: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', opacity: updatingPaymentId === p._id ? 0.6 : 1 }} onPress={() => updatePayment(p._id, 'confirmed')}>
                  {updatingPaymentId === p._id ? <ActivityIndicator size="small" color="#166534" /> : <><Check size={16} color="#166534" style={{ marginRight: 6 }} /><Text style={{ color: '#166534', fontSize: 13, fontWeight: '700' }}>Confirm</Text></>}
                </TouchableOpacity>
                <TouchableOpacity disabled={Boolean(updatingPaymentId)} style={{ flex: 1, backgroundColor: '#fef2f2', borderRadius: 10, padding: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', opacity: updatingPaymentId === p._id ? 0.6 : 1 }} onPress={() => updatePayment(p._id, 'rejected')}>
                  <X size={16} color="#dc2626" style={{ marginRight: 6 }} />
                  <Text style={{ color: '#dc2626', fontSize: 13, fontWeight: '700' }}>Reject</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))
      ) : (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ color: '#94a3b8', textAlign: 'center' }}>No payments found.</Text>
        </View>
      )}
      {!loading && !loadError && pages > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 12 }}>
          <TouchableOpacity disabled={page <= 1} onPress={() => setPage((currentPage) => currentPage - 1)} style={{ padding: 10, opacity: page <= 1 ? 0.4 : 1 }}>
            <Text style={{ color: '#2563EB', fontWeight: '700' }}>Previous</Text>
          </TouchableOpacity>
          <Text style={{ color: '#475569', fontSize: 13 }}>Page {page} of {pages} · {total} payments</Text>
          <TouchableOpacity disabled={page >= pages} onPress={() => setPage((currentPage) => currentPage + 1)} style={{ padding: 10, opacity: page >= pages ? 0.4 : 1 }}>
            <Text style={{ color: '#2563EB', fontWeight: '700' }}>Next</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}