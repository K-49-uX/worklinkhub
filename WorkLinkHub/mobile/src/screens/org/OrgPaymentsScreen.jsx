import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { CreditCard, Plus } from 'lucide-react-native';
import api from '../../api/axios.js';

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#16a34a',
  rejected: '#dc2626',
};

export default function OrgPaymentsScreen() {
  const [payments, setPayments] = useState([]);
  const [plans, setPlans] = useState([]);
  const [paymentInstructions, setPaymentInstructions] = useState({ method: '', number: '' });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState({ planId: '', reference: '' });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    Promise.all([
      api.get('/organization/payments', { params: { page: 1, limit: 20 } }),
      api.get('/plans'),
      api.get('/organization/payment-instructions'),
    ])
      .then(([paymentsRes, plansRes, instructionsRes]) => {
        if (!active) return;
        setPayments(paymentsRes.data.data || []);
        setPlans(plansRes.data || []);
        setPaymentInstructions({ method: instructionsRes.data.method || '', number: instructionsRes.data.number || '' });
      })
      .catch((e) => {
        if (active) setLoadError(e.response?.data?.message || 'Could not load subscription payments.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [reloadKey]);

  const openRequestForm = () => {
    setValues({ planId: '', reference: '' });
    setModalOpen(true);
  };

  const requestPayment = async () => {
    const reference = values.reference.trim();
    const selectedPlan = plans.find((plan) => plan._id === values.planId);
    if (!selectedPlan || !reference) {
      Alert.alert('Required fields', 'Select a subscription plan and enter the payment reference.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.post('/organization/payments', {
        planId: selectedPlan._id,
        reference,
      });
      setPayments((currentPayments) => [
        { ...data, plan: selectedPlan },
        ...currentPayments,
      ].slice(0, 20));
      setModalOpen(false);
      setValues({ planId: '', reference: '' });
      Alert.alert('Payment sent for checking', 'Payment sent for checking. We will confirm it soon.');
    } catch (e) {
      Alert.alert('Could not request payment', e.response?.data?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a' }}>Payments</Text>
        <TouchableOpacity
          testID="request-payment-button"
          accessibilityRole="button"
          accessibilityLabel="Request payment"
          style={{ backgroundColor: '#1E3A8A', borderRadius: 10, padding: 10 }}
          onPress={openRequestForm}
        >
          <Plus size={18} color="#fff" />
        </TouchableOpacity>
      </View>
      <Text style={{ fontSize: 15, color: '#475569', marginBottom: 20 }}>Subscription payments and history.</Text>

      {loadError ? (
        <View style={{ alignItems: 'center', padding: 24 }}>
          <Text style={{ color: '#dc2626', textAlign: 'center', marginBottom: 12 }}>{loadError}</Text>
          <TouchableOpacity onPress={() => setReloadKey((key) => key + 1)} style={{ backgroundColor: '#1E3A8A', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : payments.length ? (
        payments.map((payment) => {
          const statusColor = STATUS_COLORS[payment.status] || '#475569';
          return (
            <View key={payment._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a' }}>{payment.plan?.name || 'Plan'}</Text>
                <Text style={{ fontSize: 13, color: statusColor, fontWeight: '700' }}>{payment.status}</Text>
              </View>
              <Text style={{ fontSize: 14, color: '#475569', marginBottom: 8 }}>{payment.reference}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Text style={{ fontSize: 13, color: '#475569' }}>{payment.amount}</Text>
                <Text style={{ fontSize: 13, color: '#475569' }}>{new Date(payment.createdAt).toLocaleDateString()}</Text>
              </View>
            </View>
          );
        })
      ) : (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <CreditCard size={48} color="#cbd5e1" />
          <Text style={{ color: '#94a3b8', marginTop: 16 }}>No payments yet.</Text>
        </View>
      )}

      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => !saving && setModalOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.45)' }}>
          <View style={{ maxHeight: '90%', backgroundColor: '#EEF4FF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18 }}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={{ fontSize: 20, fontWeight: '800', color: '#0f172a', marginBottom: 8 }}>Request payment</Text>
              <Text style={{ fontSize: 14, color: '#475569', marginBottom: 16 }}>Select a plan and enter your payment reference.</Text>
              <Text style={{ fontSize: 14, color: '#475569', marginBottom: 16 }}>
                {paymentInstructions.method && paymentInstructions.number
                  ? `Payment method: ${paymentInstructions.method}. Payment number: ${paymentInstructions.number}.`
                  : 'Payment instructions are not available yet. Contact the administrator.'}
              </Text>
              <Text style={{ fontSize: 13, color: '#475569', fontWeight: '600', marginBottom: 8 }}>Subscription plan</Text>
              {plans.map((plan) => {
                const selected = values.planId === plan._id;
                return (
                  <TouchableOpacity
                    key={plan._id}
                    onPress={() => setValues((current) => ({ ...current, planId: plan._id }))}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={{ padding: 12, borderWidth: 1, borderColor: selected ? '#2563EB' : '#E2E8F0', borderRadius: 10, marginBottom: 8, backgroundColor: selected ? '#EFF6FF' : '#fff' }}
                  >
                    <Text style={{ fontSize: 15, color: '#0f172a', fontWeight: '700' }}>{plan.name} — ${plan.price}</Text>
                    <Text style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{plan.durationDays} days · {plan.maxActivePosts} active opportunities</Text>
                  </TouchableOpacity>
                );
              })}
              {!plans.length && <Text style={{ color: '#dc2626', marginBottom: 12 }}>No subscription plans are available.</Text>}
              <Text style={{ fontSize: 13, color: '#475569', fontWeight: '600', marginTop: 8, marginBottom: 6 }}>Payment reference</Text>
              <TextInput
                value={values.reference}
                onChangeText={(reference) => setValues((current) => ({ ...current, reference }))}
                placeholder="Transaction reference"
                autoCapitalize="none"
                style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, fontSize: 14, color: '#0f172a', backgroundColor: '#fff', marginBottom: 18 }}
              />
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
                <TouchableOpacity disabled={saving} onPress={() => setModalOpen(false)} style={{ flex: 1, padding: 14, alignItems: 'center', borderRadius: 10, backgroundColor: '#e2e8f0' }}>
                  <Text style={{ color: '#475569', fontWeight: '700' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity disabled={saving || !plans.length} onPress={requestPayment} style={{ flex: 1, padding: 14, alignItems: 'center', borderRadius: 10, backgroundColor: '#1E3A8A', opacity: saving || !plans.length ? 0.6 : 1 }}>
                  {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700' }}>Submit request</Text>}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
