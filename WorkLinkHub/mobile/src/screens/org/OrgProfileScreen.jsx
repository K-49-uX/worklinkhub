import { useEffect, useState } from 'react';
import { View, TextInput, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { Mail, Phone, MapPin, Building, Globe, Link } from 'lucide-react-native';
import api from '../../api/axios.js';

const normalizeUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const profileFields = (org) => ({
  name: org.name || '',
  description: org.description || '',
  contactPhone: org.contactPhone || '',
  contactEmail: org.contactEmail || '',
  website: org.website || '',
  linkedin: org.linkedin || '',
  emergencyContact: org.emergencyContact || '',
  address: org.address || '',
});

export default function OrgProfileScreen({ route }) {
  const id = route?.params?.id;
  const [org, setOrg] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', contactPhone: '', contactEmail: '', website: '', linkedin: '', emergencyContact: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    api.get(id ? `/organizations/${id}` : '/organization/me')
      .then((res) => {
        if (!active) return;
        const organization = res.data.organization || res.data;
        setOrg(organization);
        setForm(profileFields(organization));
      })
      .catch((e) => {
        if (active) setLoadError(e.response?.data?.message || 'Could not load organization profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, reloadKey]);

  const cancelEdit = () => {
    setForm(profileFields(org));
    setEditing(false);
  };

  const saveProfile = async () => {
    if (!form.name.trim()) {
      Alert.alert('Organization name required', 'Enter an organization name before saving.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/organization/me', {
        name: form.name.trim(),
        description: form.description.trim(),
        contactPhone: form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim(),
        website: normalizeUrl(form.website),
        linkedin: normalizeUrl(form.linkedin),
        emergencyContact: form.emergencyContact.trim(),
        address: form.address.trim(),
      });
      setOrg((currentOrg) => ({
        ...currentOrg,
        ...data,
        plan: currentOrg.plan,
        subscriptionExpiry: currentOrg.subscriptionExpiry,
      }));
      setForm(profileFields({ ...org, ...data }));
      setEditing(false);
      Alert.alert('Profile saved', 'Your organization profile has been updated.');
    } catch (e) {
      Alert.alert('Could not save profile', e.response?.data?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  if (loadError || !org) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <StatusBar style="auto" />
        <Text style={{ color: '#dc2626', textAlign: 'center', marginBottom: 12 }}>{loadError || 'Organization profile is unavailable.'}</Text>
        <TouchableOpacity onPress={() => setReloadKey((key) => key + 1)} style={{ backgroundColor: '#1E3A8A', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ alignItems: 'center', marginBottom: 24 }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
          <Building size={32} color="#2563EB" />
        </View>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginTop: 16, marginBottom: 8 }}>{org.name}</Text>
        <Text style={{ fontSize: 14, color: '#475569', textAlign: 'center' }}>{org.description || ''}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: org.status === 'active' ? '#16a34a' : '#f59e0b' }} />
          <Text style={{ fontSize: 13, color: '#475569', fontWeight: '600' }}>{org.status}</Text>
        </View>
      </View>

      <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#e2e8f0' }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 16 }}>{editing ? 'Edit organization profile' : 'Contact details'}</Text>
        {editing ? (
          <>
            {[
              ['Organization name', 'name'],
              ['Description', 'description'],
              ['Phone', 'contactPhone'],
              ['Organization email', 'contactEmail'],
              ['Website link', 'website'],
              ['LinkedIn link', 'linkedin'],
              ['Emergency contact (name and phone)', 'emergencyContact'],
              ['Address', 'address'],
            ].map(([label, key]) => (
              <View key={key} style={{ marginBottom: 12 }}>
                <Text style={{ color: '#475569', fontSize: 13, fontWeight: '600', marginBottom: 5 }}>{label}</Text>
                <TextInput
                  value={form[key]}
                  onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
                  placeholder={label}
                  editable={!saving}
                  keyboardType={key === 'contactEmail' ? 'email-address' : key === 'contactPhone' ? 'phone-pad' : ['website', 'linkedin'].includes(key) ? 'url' : 'default'}
                  autoCapitalize={['contactEmail', 'website', 'linkedin'].includes(key) ? 'none' : 'sentences'}
                  autoCorrect={!['contactEmail', 'website', 'linkedin'].includes(key)}
                  multiline={key === 'description' || key === 'address'}
                  style={{ minHeight: key === 'description' || key === 'address' ? 72 : 46, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, color: '#0f172a', backgroundColor: '#fff', textAlignVertical: 'top' }}
                />
              </View>
            ))}
          </>
        ) : (
          <>
            {org.contactPhone && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Phone size={16} color="#2563EB" />
                <Text style={{ fontSize: 14, color: '#475569' }}>{org.contactPhone}</Text>
              </View>
            )}
            {org.contactEmail && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Mail size={16} color="#2563EB" />
                <Text style={{ fontSize: 14, color: '#475569' }}>{org.contactEmail}</Text>
              </View>
            )}
            {org.website && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Globe size={16} color="#2563EB" />
                <Text style={{ fontSize: 14, color: '#475569' }}>{org.website}</Text>
              </View>
            )}
            {org.linkedin && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Link size={16} color="#2563EB" />
                <Text style={{ fontSize: 14, color: '#475569' }}>{org.linkedin}</Text>
              </View>
            )}
            {!id && org.emergencyContact && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Phone size={16} color="#2563EB" />
                <Text style={{ fontSize: 14, color: '#475569' }}>Emergency contact (private): {org.emergencyContact}</Text>
              </View>
            )}
            {org.address && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <MapPin size={16} color="#2563EB" />
                <Text style={{ fontSize: 14, color: '#475569' }}>{org.address}</Text>
              </View>
            )}
            {!org.contactPhone && !org.contactEmail && !org.website && !org.linkedin && !org.address && (!org.emergencyContact || id) && (
              <Text style={{ color: '#94a3b8' }}>No contact details have been added.</Text>
            )}
            {org.plan && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderColor: '#f1f5f9' }}>
                <View>
                  <Text style={{ fontSize: 13, color: '#475569' }}>Plan</Text>
                  <Text style={{ fontSize: 15, color: '#0f172a', fontWeight: '700' }}>{org.plan.name}</Text>
                </View>
                {org.subscriptionExpiry && (
                  <Text style={{ fontSize: 13, color: '#475569' }}>{new Date(org.subscriptionExpiry).toLocaleDateString()}</Text>
                )}
              </View>
            )}
          </>
        )}
      </View>

      {!id && (editing ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity disabled={saving} onPress={cancelEdit} style={{ flex: 1, backgroundColor: '#e2e8f0', borderRadius: 12, padding: 16, alignItems: 'center' }}>
            <Text style={{ color: '#475569', fontSize: 15, fontWeight: '700' }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity disabled={saving} onPress={saveProfile} style={{ flex: 1, backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', opacity: saving ? 0.6 : 1 }}>
            {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>Save changes</Text>}
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => setEditing(true)}
          style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}
        >
          <Text style={{ color: '#2563EB', fontSize: 16, fontWeight: '700' }}>Edit profile</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
