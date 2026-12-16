import { useEffect, useState } from 'react';
import { Alert, View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { ChevronRight, Bell } from 'lucide-react-native';
import api from '../../api/axios.js';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.get('/notifications'), api.get('/notifications/unread-count'), api.get('/announcements')])
      .then(([notificationsRes, countRes, announcementsRes]) => {
        if (!active) return;
        setNotifications(notificationsRes.data.data || []);
        setUnreadCount(countRes.data.count || 0);
        setAnnouncements(announcementsRes.data.data || []);
      })
      .catch((error) => Alert.alert('Something went wrong', error.response?.data?.message || 'Please try again.'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map((n) => (n._id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (e) { /* ignore */ }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (e) { /* ignore */ }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#0f172a' }}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={{ color: '#2563EB', fontSize: 14, fontWeight: '600' }}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>
      {announcements.map((announcement) => (
        <View key={announcement._id} style={{ backgroundColor: '#EFF6FF', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#BFDBFE' }}>
          <Text style={{ color: '#2563EB', fontSize: 12, fontWeight: '700', marginBottom: 5 }}>Announcement</Text>
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 }}>{announcement.title}</Text>
          <Text style={{ fontSize: 15, color: '#475569' }}>{announcement.message}</Text>
        </View>
      ))}
      {notifications.length ? (
        notifications.map((n) => (
          <TouchableOpacity key={n._id} style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0', borderLeftWidth: 4, borderLeftColor: n.read ? '#e2e8f0' : '#2563EB' }} onPress={() => { markRead(n._id); if (n.opportunity?._id) navigation.navigate('OpportunityDetail', { id: n.opportunity._id }); }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: n.read ? '#e2e8f0' : '#2563EB', marginRight: 12, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, color: '#0f172a', marginBottom: 4 }}>{n.message}</Text>
              {n.opportunity?._id && <Text style={{ fontSize: 13, color: '#2563EB', fontWeight: '600' }}><ChevronRight size={14} style={{ marginRight: 4 }} /> Tap to open opportunity</Text>}
            </View>
          </TouchableOpacity>
        ))
      ) : announcements.length === 0 ? (
        <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Bell size={48} color="#cbd5e1" />
          <Text style={{ color: '#475569', marginTop: 16, textAlign: 'center' }}>No alerts yet. Follow organizations to get notified.</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Organizations')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, marginTop: 12, borderRadius: 12, backgroundColor: '#1E3A8A' }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Find organizations</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </ScrollView>
  );
}