import { useEffect, useState } from 'react';
import { View, TextInput, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, FlatList } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { Search, BriefcaseBusiness, GraduationCap, HandHeart } from 'lucide-react-native';
import api from '../../api/axios.js';
import ResidentGuide from '../../components/ResidentGuide.jsx';
import CategoryBadge from '../../components/CategoryBadge.jsx';

const CATEGORIES = [
  { key: '', label: 'All', icon: BriefcaseBusiness },
  { key: 'job', label: 'Jobs', icon: BriefcaseBusiness },
  { key: 'training', label: 'Training', icon: GraduationCap },
  { key: 'volunteer', label: 'Volunteer', icon: HandHeart },
];

export default function BrowseScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', category: '', page: 1 });
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/opportunities', { params: { q: filters.q, category: filters.category, page: filters.page, limit: 10 } })
      .then((res) => { if (active) setData(res.data.data || []); })
      .catch(() => {})
      .finally(() => { if (active) { setLoading(false); setRefreshing(false); } });
    return () => { active = false; };
  }, [filters.q, filters.category, filters.page, refreshKey]);

  const onRefresh = () => {
    setRefreshing(true);
    setFilters((current) => ({ ...current, page: 1 }));
    setRefreshKey((current) => current + 1);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#EEF4FF' }}>
      <StatusBar style="auto" />
      <View style={{ padding: 16 }}>
        <ResidentGuide navigation={navigation} />
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 4 }}>Browse opportunities</Text>
        <Text style={{ fontSize: 15, color: '#475569' }}>Find work, training, and volunteer roles near you.</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
          {[
            ['Following', 'Following'],
            ['Notifications', 'Notifications'],
            ['Saved', 'Saved'],
            ['Profile', 'Profile'],
            ['Help', 'Info', 'help'],
            ['Settings', 'Settings'],
          ].map(([label, route]) => (
            <TouchableOpacity
              key={route}
              onPress={() => route === 'Info' ? navigation.navigate(route, { page: 'help' }) : navigation.navigate(route)}
              accessibilityRole="button"
              style={{ paddingHorizontal: 13, paddingVertical: 9, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', marginRight: 8 }}
            >
              <Text style={{ color: '#2563EB', fontSize: 13, fontWeight: '600' }}>{label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, backgroundColor: '#fff', marginVertical: 16, paddingHorizontal: 12 }}>
          <Search size={18} color="#94a3b8" style={{ marginRight: 8 }} />
          <TextInput style={{ flex: 1, paddingVertical: 12, fontSize: 15, color: '#0f172a' }} value={filters.q} onChangeText={(t) => setFilters({ ...filters, q: t, page: 1 })} placeholder="Search opportunities…" />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              onPress={() => setFilters((current) => ({ ...current, category: cat.key, page: 1 }))}
              accessibilityRole="button"
              accessibilityState={{ selected: filters.category === cat.key }}
              style={{ paddingHorizontal: 16, paddingVertical: 10, backgroundColor: filters.category === cat.key ? '#1E3A8A' : '#fff', borderRadius: 10, borderWidth: 1, borderColor: filters.category === cat.key ? '#1E3A8A' : '#e2e8f0', marginRight: 10 }}
            >
              <cat.icon size={16} color={filters.category === cat.key ? '#fff' : '#475569'} style={{ marginRight: 6 }} />
              <Text style={{ fontSize: 14, fontWeight: '600', color: filters.category === cat.key ? '#fff' : '#0f172a' }}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" color="#2563EB" /></View>
      ) : data.length ? (
        <FlatList
          data={data}
          keyExtractor={(item) => item._id}
          refreshing={refreshing}
          onRefresh={onRefresh}
          renderItem={({ item }) => (
            <TouchableOpacity style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }} onPress={() => navigation.navigate('OpportunityDetail', { id: item._id })}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <CategoryBadge category={item.category} />
                <Text style={{ fontSize: 11, color: '#94a3b8' }}>{item.organization?.name}</Text>
              </View>
              <Text style={{ fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>{item.title}</Text>
              <Text style={{ fontSize: 14, color: '#475569', marginBottom: 8 }}>{item.description}</Text>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Text style={{ fontSize: 13, color: '#475569' }}>{item.location}</Text>
                {item.deadline && <Text style={{ fontSize: 13, color: '#475569' }}>Apply by {new Date(item.deadline).toLocaleDateString()}</Text>}
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ color: '#94a3b8', textAlign: 'center', fontSize: 15 }}>We could not find anything. Try a different word or remove a filter.</Text>
        </View>
      )}
    </View>
  );
}