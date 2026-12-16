import { useEffect, useState } from 'react';
import { Alert, Modal, View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, TextInput } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { Plus, Trash2, Edit3, Play, Pause, Users, X } from 'lucide-react-native';
import api from '../../api/axios.js';

const EMPTY_FORM = { title: '', category: 'job', description: '', requirements: '', howToApply: '', location: '', deadline: '' };
const CATEGORIES = ['job', 'training', 'volunteer'];

export default function OrgOpportunitiesScreen() {
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [interestedOpp, setInterestedOpp] = useState(null);
  const [interestedResidents, setInterestedResidents] = useState([]);
  const [loadingResidents, setLoadingResidents] = useState(false);
  const [residentsError, setResidentsError] = useState('');
  const [residentReloadKey, setResidentReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/organization/opportunities', { params: { page: 1, limit: 20 } })
      .then((res) => { if (active) setOpps(res.data.data || []); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!interestedOpp) return undefined;
    let active = true;
    setLoadingResidents(true);
    setResidentsError('');
    api.get(`/organization/opportunities/${interestedOpp._id}/interested`)
      .then((res) => {
        if (active) setInterestedResidents(res.data?.data || []);
      })
      .catch((e) => {
        if (active) setResidentsError(e.response?.data?.message || 'Could not load interested residents.');
      })
      .finally(() => {
        if (active) setLoadingResidents(false);
      });
    return () => { active = false; };
  }, [interestedOpp?._id, residentReloadKey]);

  const toggleStatus = async (id, current) => {
    const next = current === 'open' ? 'closed' : 'open';
    try {
      await api.patch(`/opportunities/${id}/status`, { status: next });
      setOpps((currentOpps) => currentOpps.map((o) => o._id === id ? { ...o, status: next } : o));
    } catch (e) {
      Alert.alert('Could not update status', e.response?.data?.message || 'Please try again.');
    }
  };

  const removeOpp = async (id) => {
    try {
      await api.delete(`/opportunities/${id}`);
      setOpps((currentOpps) => currentOpps.filter((o) => o._id !== id));
    } catch (e) {
      Alert.alert('Could not delete opportunity', e.response?.data?.message || 'Please try again.');
    }
  };

  const confirmRemove = (id) => {
    Alert.alert('Delete opportunity?', 'This will permanently delete the opportunity.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeOpp(id) },
    ]);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (opp) => {
    setEditingId(opp._id);
    setForm({
      title: opp.title || '',
      category: opp.category || 'job',
      description: opp.description || '',
      requirements: (opp.requirements || []).join(', '),
      howToApply: opp.howToApply || '',
      location: opp.location || '',
      deadline: opp.deadline ? new Date(opp.deadline).toISOString().slice(0, 10) : '',
    });
    setFormOpen(true);
  };

  const submit = async () => {
    const requiredValues = [form.title, form.description, form.howToApply];
    if (requiredValues.some((value) => !value.trim())) {
      Alert.alert('Required fields', 'Enter a title, description, and application instructions.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      requirements: form.requirements.split(',').map((item) => item.trim()).filter(Boolean),
      howToApply: form.howToApply.trim(),
      ...(form.location.trim() && { location: form.location.trim() }),
      ...(form.deadline.trim() && { deadline: form.deadline.trim() }),
    };

    setSaving(true);
    try {
      if (editingId) {
        const { data } = await api.put(`/opportunities/${editingId}`, payload);
        setOpps((currentOpps) => currentOpps.map((o) => o._id === editingId ? data : o));
      } else {
        const { data } = await api.post('/opportunities', payload);
        setOpps((currentOpps) => [data, ...currentOpps]);
        Alert.alert('Published', `Published. ${data.followersNotified || 0} followers have been notified.`);
      }
      setFormOpen(false);
    } catch (e) {
      Alert.alert('Could not save opportunity', e.response?.data?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = opps.filter((o) => o.title.toLowerCase().includes(query.toLowerCase()));

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 4 }}>Opportunities</Text>
          <Text style={{ fontSize: 15, color: '#475569' }}>Manage your posted opportunities.</Text>
        </View>
        <TouchableOpacity onPress={openCreate} accessibilityRole="button" style={{ backgroundColor: '#1E3A8A', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11, flexDirection: 'row', alignItems: 'center' }}>
          <Plus size={16} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700', marginLeft: 5 }}>Create</Text>
        </TouchableOpacity>
      </View>

      <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#0f172a', marginBottom: 16 }} value={query} onChangeText={setQuery} placeholder="Search opportunities…" />

      {filtered.length ? (
        filtered.map((opp) => (
          <View key={opp._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#dcfce7', color: '#166534' }}>{opp.category}</Text>
              <Text style={{ fontSize: 11, color: opp.status === 'open' ? '#166534' : '#dc2626', fontWeight: '700' }}>{opp.status}</Text>
            </View>
            <Text style={{ fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>{opp.title}</Text>
            <Text style={{ fontSize: 14, color: '#475569', marginBottom: 12 }}>{opp.description}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity style={{ flex: 1, backgroundColor: '#f1f5f9', borderRadius: 10, padding: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={() => openEdit(opp)} accessibilityRole="button">
                <Edit3 size={14} color="#2563EB" />
                <Text style={{ marginLeft: 6, fontSize: 13, color: '#2563EB' }}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, backgroundColor: '#f1f5f9', borderRadius: 10, padding: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={() => toggleStatus(opp._id, opp.status)}>
                {opp.status === 'open' ? <Pause size={14} color="#94a3b8" /> : <Play size={14} color="#16a34a" />}
                <Text style={{ marginLeft: 6, fontSize: 13, color: '#475569' }}>{opp.status === 'open' ? 'Close' : 'Open'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ padding: 10, backgroundColor: '#fef2f2', borderRadius: 10 }} onPress={() => confirmRemove(opp._id)} accessibilityRole="button" accessibilityLabel="Delete opportunity">
                <Trash2 size={16} color="#dc2626" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={{ marginTop: 8, backgroundColor: '#EFF6FF', borderRadius: 10, padding: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}
              onPress={() => { setInterestedResidents([]); setInterestedOpp(opp); }}
              accessibilityRole="button"
              accessibilityLabel={`View interested residents for ${opp.title}`}
            >
              <Users size={15} color="#2563EB" />
              <Text style={{ marginLeft: 6, fontSize: 13, color: '#2563EB', fontWeight: '700' }}>Interested residents</Text>
            </TouchableOpacity>
          </View>
        ))
      ) : (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ color: '#94a3b8', textAlign: 'center' }}>No opportunities found.</Text>
        </View>
      )}
      <Modal visible={formOpen} transparent animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.45)' }}>
          <View style={{ maxHeight: '90%', backgroundColor: '#EEF4FF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18 }}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={{ fontSize: 20, fontWeight: '800', color: '#0f172a', marginBottom: 16 }}>
                {editingId ? 'Edit opportunity' : 'Create opportunity'}
              </Text>
              {[
                ['Title', 'title'],
                ['Description', 'description'],
                ['Requirements (comma separated)', 'requirements'],
                ['How to apply', 'howToApply'],
                ['Location', 'location'],
                ['Deadline (YYYY-MM-DD)', 'deadline'],
              ].map(([label, key]) => (
                <View key={key} style={{ marginBottom: 12 }}>
                  <Text style={{ color: '#475569', fontSize: 13, fontWeight: '600', marginBottom: 5 }}>{label}</Text>
                  <TextInput
                    value={form[key]}
                    onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
                    placeholder={label}
                    multiline={key === 'description' || key === 'requirements' || key === 'howToApply'}
                    style={{ minHeight: key === 'description' || key === 'requirements' || key === 'howToApply' ? 76 : 46, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, color: '#0f172a', backgroundColor: '#fff', textAlignVertical: 'top' }}
                  />
                </View>
              ))}
              <Text style={{ color: '#475569', fontSize: 13, fontWeight: '600', marginBottom: 7 }}>Category</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
                {CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category}
                    onPress={() => setForm((current) => ({ ...current, category }))}
                    accessibilityRole="button"
                    accessibilityState={{ selected: form.category === category }}
                    style={{ flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center', backgroundColor: form.category === category ? '#1E3A8A' : '#fff', borderWidth: 1, borderColor: form.category === category ? '#1E3A8A' : '#E2E8F0' }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '600', color: form.category === category ? '#fff' : '#475569' }}>{category}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
                <TouchableOpacity onPress={() => setFormOpen(false)} disabled={saving} style={{ flex: 1, padding: 14, alignItems: 'center', borderRadius: 10, backgroundColor: '#e2e8f0' }}>
                  <Text style={{ color: '#475569', fontWeight: '700' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={submit} disabled={saving} style={{ flex: 1, padding: 14, alignItems: 'center', borderRadius: 10, backgroundColor: '#1E3A8A', opacity: saving ? 0.6 : 1 }}>
                  <Text style={{ color: '#fff', fontWeight: '700' }}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
      <Modal visible={Boolean(interestedOpp)} transparent animationType="slide" onRequestClose={() => setInterestedOpp(null)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.45)' }}>
          <View style={{ maxHeight: '90%', backgroundColor: '#EEF4FF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#0f172a' }}>Interested residents</Text>
                <Text style={{ fontSize: 14, color: '#475569', marginTop: 4 }}>{interestedOpp?.title}</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close interested residents" onPress={() => setInterestedOpp(null)} style={{ padding: 6 }}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>
            {loadingResidents ? (
              <View style={{ padding: 32, alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#2563EB" />
              </View>
            ) : residentsError ? (
              <View style={{ alignItems: 'center', padding: 24 }}>
                <Text style={{ color: '#dc2626', textAlign: 'center', marginBottom: 12 }}>{residentsError}</Text>
                <TouchableOpacity onPress={() => setResidentReloadKey((key) => key + 1)} style={{ backgroundColor: '#1E3A8A', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
                  <Text style={{ color: '#fff', fontWeight: '700' }}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : interestedResidents.length ? (
              <ScrollView keyboardShouldPersistTaps="handled">
                {interestedResidents.map((resident) => {
                  const profile = resident.profile || {};
                  return (
                    <View key={resident._id} style={{ backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0' }}>
                      <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>{resident.name || 'Resident'}</Text>
                      {resident.email && <Text style={{ fontSize: 13, color: '#2563EB', marginTop: 3 }}>{resident.email}</Text>}
                      {profile.phone && <Text style={{ fontSize: 13, color: '#475569', marginTop: 3 }}>Phone: {profile.phone}</Text>}
                      {profile.skills?.length > 0 && <Text style={{ fontSize: 13, color: '#475569', marginTop: 8 }}>Skills: {profile.skills.join(', ')}</Text>}
                      {profile.languages?.length > 0 && <Text style={{ fontSize: 13, color: '#475569', marginTop: 5 }}>Languages: {profile.languages.join(', ')}</Text>}
                      {profile.bio && <Text style={{ fontSize: 13, color: '#475569', marginTop: 8 }}>{profile.bio}</Text>}
                    </View>
                  );
                })}
              </ScrollView>
            ) : (
              <View style={{ alignItems: 'center', padding: 32 }}>
                <Users size={36} color="#cbd5e1" />
                <Text style={{ color: '#475569', textAlign: 'center', marginTop: 12 }}>No residents have expressed interest yet.</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}