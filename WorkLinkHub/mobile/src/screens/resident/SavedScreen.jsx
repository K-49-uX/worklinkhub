import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import api from '../../api/axios.js';
import CategoryBadge from '../../components/CategoryBadge.jsx';

export default function SavedScreen({ navigation }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/bookmarks').then((res) => { if (active) setBookmarks(res.data.data || []); }).catch(() => {}).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const removeBookmark = async (oppId) => {
    try {
      await api.delete(`/bookmarks/${oppId}`);
      setBookmarks(bookmarks.filter((b) => b.opportunity._id !== oppId));
    } catch (e) { /* ignore */ }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 16 }}>Saved</Text>
      <Text style={{ fontSize: 15, color: '#475569', marginBottom: 24 }}>Bookmark opportunities you are interested in to find them here later.</Text>
      {bookmarks.length ? (
        bookmarks.map((b) => {
          const opp = b.opportunity;
          return (
            <TouchableOpacity key={b._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' }} onPress={() => navigation.navigate('OpportunityDetail', { id: opp._id })}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <CategoryBadge category={opp.category} />
                <Text style={{ fontSize: 11, color: '#94a3b8' }}>{opp.organization?.name}</Text>
              </View>
              <Text style={{ fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>{opp.title}</Text>
              <Text style={{ fontSize: 14, color: '#475569', marginBottom: 8 }}>{opp.description}</Text>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <TouchableOpacity style={{ padding: 8, backgroundColor: '#f1f5f9', borderRadius: 8 }} onPress={(e) => { e.stopPropagation(); removeBookmark(opp._id); }}>
                  <Text style={{ color: '#dc2626', fontSize: 14, fontWeight: '600' }}>Unsave</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })
      ) : (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ color: '#475569', textAlign: 'center', marginTop: 16 }}>You have not saved anything. Tap the bookmark on an opportunity to keep it here.</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Browse')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, marginTop: 12, borderRadius: 12, backgroundColor: '#1E3A8A' }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Find opportunities</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}