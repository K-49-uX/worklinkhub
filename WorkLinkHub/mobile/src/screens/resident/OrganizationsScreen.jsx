import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, TouchableOpacity, View } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import api from '../../api/axios.js';
import { colors } from '../../theme.js';

export default function OrganizationsScreen() {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/public/organizations').then(({ data }) => {
      if (active) setOrganizations(data);
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || 'Could not load organizations. Please try again.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const toggleFollow = async (organization) => {
    try {
      if (organization.isFollowing) await api.delete(`/follows/${organization._id}`);
      else await api.post(`/follows/${organization._id}`);
      setOrganizations((current) => current.map((item) => item._id === organization._id ? { ...item, isFollowing: !item.isFollowing } : item));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 18 }}>
      <Text style={{ color: colors.heading, fontSize: 24, fontWeight: '700', marginBottom: 8 }}>Find organizations</Text>
      <Text style={{ color: colors.body, fontSize: 15, marginBottom: 18 }}>Follow organizations you trust to see their new opportunities and alerts.</Text>
      {loading ? <ActivityIndicator color={colors.brand} /> : error ? <Text style={{ color: colors.danger }}>{error}</Text> : organizations.length ? organizations.map((organization) => (
        <View key={organization._id} style={{ padding: 16, marginBottom: 12, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white }}>
          <Text style={{ color: colors.success, fontWeight: '700', marginBottom: 5 }}>Verified</Text>
          <Text style={{ color: colors.heading, fontSize: 18, fontWeight: '700' }}>{organization.name}</Text>
          <Text style={{ color: colors.body, fontSize: 15, marginTop: 6, marginBottom: 12 }}>{organization.description || 'A verified organization in the Kakuma community.'}</Text>
          <TouchableOpacity onPress={() => toggleFollow(organization)} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: organization.isFollowing ? colors.white : colors.button, borderWidth: organization.isFollowing ? 1 : 0, borderColor: colors.button }}>
            <Text style={{ color: organization.isFollowing ? colors.button : colors.white, fontWeight: '700' }}>{organization.isFollowing ? 'Following' : 'Follow'}</Text>
          </TouchableOpacity>
        </View>
      )) : <Text style={{ color: colors.body }}>No verified organizations yet.</Text>}
    </ScrollView>
  );
}
