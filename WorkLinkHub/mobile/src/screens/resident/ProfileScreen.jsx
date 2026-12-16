import { useEffect, useState } from 'react';
import { View, TextInput, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { User, Save } from 'lucide-react-native';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ProfileScreen({ navigation }) {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: '', skills: [], languages: [], bio: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    api.get('/resident/profile').then((res) => {
      const p = res.data.profile || {};
      if (active) {
        setProfile({ name: res.data.user?.name || '', skills: p.skills || [], languages: p.languages || [], bio: p.bio || '', phone: p.phone || '' });
      }
    }).catch((e) => {
      if (active) setLoadError(e.response?.data?.message || 'Could not load your profile.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reloadKey]);

  const addSkill = () => {
    const s = newSkill.trim();
    if (!s || profile.skills.includes(s)) return;
    setProfile({ ...profile, skills: [...profile.skills, s] });
    setNewSkill('');
  };

  const removeSkill = (s) => setProfile({ ...profile, skills: profile.skills.filter((x) => x !== s) });
  const completedProfileFields = [
    profile.name.trim(),
    profile.skills.length > 0,
    profile.languages.length > 0,
    profile.phone.trim(),
    profile.bio.trim(),
  ].filter(Boolean).length;
  const profileStrength = Math.round((completedProfileFields / 5) * 100);

  const submit = async () => {
    if (!profile.name.trim()) {
      Alert.alert('Name required', 'Enter your name before saving.');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/resident/profile', {
        name: profile.name.trim(), skills: profile.skills,
        languages: profile.languages, bio: profile.bio, phone: profile.phone,
      });
      const savedName = data.user?.name || profile.name.trim();
      setProfile((currentProfile) => ({ ...currentProfile, name: savedName }));
      try {
        await updateUser({ name: savedName });
      } catch {
        Alert.alert('Profile saved', 'Your profile was updated, but this device could not sync the saved account name.');
        return;
      }
      Alert.alert('Profile saved', 'Your profile has been updated.');
    } catch (err) {
      Alert.alert('Could not save profile', err.response?.data?.message || 'Please try again.');
    } finally { setSaving(false); }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  if (loadError) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <StatusBar style="auto" />
        <Text style={{ color: '#dc2626', textAlign: 'center', marginBottom: 12 }}>{loadError}</Text>
        <TouchableOpacity onPress={() => setReloadKey((key) => key + 1)} style={{ backgroundColor: '#1E3A8A', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ marginBottom: 24 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
          <User size={24} color="#2563EB" />
        </View>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginTop: 16, marginBottom: 4 }}>{user?.name || profile.name}</Text>
        <Text style={{ fontSize: 15, color: '#475569' }}>Profile</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ alignSelf: 'flex-start', marginTop: 12, paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: '#1E3A8A', borderRadius: 10 }}>
          <Text style={{ color: '#1E3A8A', fontWeight: '700' }}>Settings</Text>
        </TouchableOpacity>
      </View>

      <View style={{ padding: 16, marginBottom: 16, borderRadius: 16, backgroundColor: '#EFF6FF' }}>
        <Text style={{ color: '#0f172a', fontWeight: '700' }}>Profile strength: {profileStrength}%</Text>
        <View style={{ height: 8, marginTop: 8, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
          <View style={{ width: `${profileStrength}%`, height: '100%', backgroundColor: '#2563EB' }} />
        </View>
        {profileStrength < 100 && <Text style={{ color: '#475569', marginTop: 6 }}>Add your skills so organizations can find you.</Text>}
      </View>

      <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#e2e8f0' }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 16 }}>Your name</Text>
        <TextInput testID="profile-name-input" accessibilityLabel="Your name" style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 14, fontSize: 15, color: '#0f172a', marginBottom: 16 }} value={profile.name} onChangeText={(t) => setProfile({ ...profile, name: t })} />

        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}>Skills</Text>
        <View style={{ flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {profile.skills.map((s) => (
            <TouchableOpacity key={s} style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#F0F9FF', borderRadius: 20, borderWidth: 1, borderColor: '#a7f3d0' }} onPress={() => removeSkill(s)}>
              <Text style={{ fontSize: 13, color: '#047857', fontWeight: '600' }}>{s}</Text>
              <Text style={{ color: '#047857', fontWeight: '700', marginLeft: 4 }}>×</Text>
            </TouchableOpacity>
          ))}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput style={{ flex: 1, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: '#0f172a', marginRight: 8 }} value={newSkill} onChangeText={setNewSkill} onSubmitEditing={addSkill} placeholder="Add skill" />
            <TouchableOpacity style={{ paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#1E3A8A', borderRadius: 20 }} onPress={addSkill}>
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}>Languages (comma separated)</Text>
        <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 14, fontSize: 15, color: '#0f172a', marginBottom: 16 }} value={profile.languages.join(', ')} onChangeText={(t) => setProfile({ ...profile, languages: t.split(',').map((l) => l.trim()).filter(Boolean) })} />

        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}>Bio</Text>
        <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 14, fontSize: 15, color: '#0f172a', minHeight: 80, textAlignVertical: 'top' }} value={profile.bio} onChangeText={(t) => setProfile({ ...profile, bio: t })} />

        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12 }}>Phone</Text>
        <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 14, fontSize: 15, color: '#0f172a' }} value={profile.phone} onChangeText={(t) => setProfile({ ...profile, phone: t })} keyboardType="phone-pad" />

        <TouchableOpacity style={{ backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 20, opacity: saving ? 0.6 : 1 }} onPress={submit} disabled={saving}>
          <Save size={16} color="#fff" style={{ marginRight: 8 }} />
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{saving ? 'Saving…' : 'Save changes'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}