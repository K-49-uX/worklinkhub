import { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StatusBar, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { MapPin, CalendarDays, Mail, Phone, ChevronRight, Heart, Bookmark, Users } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import CategoryBadge from '../../components/CategoryBadge.jsx';

export default function OpportunityDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const { id } = route.params;
  const [opp, setOpp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get(`/opportunities/${id}`).then((res) => { if (active) setOpp(res.data); }).catch(() => { navigation.goBack(); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, navigation]);

  const toggleBookmark = async () => {
    if (!user) return Alert.alert('Login required', 'Please log in to save opportunities.');
    try {
      const method = opp.isBookmarked ? 'delete' : 'post';
      await api[method](`/bookmarks/${opp._id}`);
      setOpp({ ...opp, isBookmarked: !opp.isBookmarked });
    } catch (e) { Alert.alert('Error', 'Could not save opportunity.'); }
  };

  const toggleInterest = async () => {
    if (!user) return Alert.alert('Login required', 'Please log in to express interest.');
    try {
      const method = opp.isInterested ? 'delete' : 'post';
      await api[method](`/interests/${opp._id}`);
      setOpp({ ...opp, isInterested: !opp.isInterested });
    } catch (e) { Alert.alert('Error', 'Could not mark interest.'); }
  };

  const followOrg = async () => {
    if (!user) return Alert.alert('Login required', 'Please log in to follow organizations.');
    try {
      const method = opp.isFollowing ? 'delete' : 'post';
      await api[method](`/follows/${opp.organization._id}`);
      setOpp({ ...opp, isFollowing: !opp.isFollowing });
    } catch (e) { Alert.alert('Error', 'Could not follow organization.'); }
  };

  const sendReport = async () => {
    if (!reportReason) return Alert.alert('Choose a reason', 'Select why you are reporting this opportunity.');
    setReporting(true);
    try {
      await api.post(`/opportunities/${opp._id}/report`, { reason: reportReason, details: reportDetails });
      setReportOpen(false);
      setReportReason('');
      setReportDetails('');
      Alert.alert('Thank you. We will look into it.');
    } catch (error) {
      Alert.alert('Could not send report', error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setReporting(false);
    }
  };

  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><StatusBar style="auto" /><ActivityIndicator size="large" color="#2563EB" /></View>;
  if (!opp) return null;

  const daysLeft = opp.deadline ? Math.ceil((new Date(opp.deadline) - Date.now()) / 86400000) : null;

  return (
    <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 16 }}>
      <StatusBar style="auto" />
      <TouchableOpacity style={{ marginBottom: 16 }} onPress={() => navigation.goBack()}>
        <Text style={{ color: '#2563EB', fontSize: 15, fontWeight: '600' }}><ChevronRight size={16} style={{ marginRight: 6 }} /> Back to browse</Text>
      </TouchableOpacity>
      <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#e2e8f0' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <CategoryBadge category={opp.category} />
          <Text style={{ fontSize: 12, color: '#16A34A', fontWeight: '700' }}>Verified</Text>
        </View>
        <Text style={{ fontSize: 13, color: '#475569', marginBottom: 4 }}>Posted by {opp.organization?.name}</Text>
        <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a', marginBottom: 12 }}>{opp.title}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><MapPin size={16} color="#2563EB" /><Text style={{ fontSize: 14, color: '#475569' }}>{opp.location}</Text></View>
          {opp.deadline && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><CalendarDays size={16} color="#2563EB" /><Text style={{ fontSize: 14, color: '#475569' }}>Deadline: {new Date(opp.deadline).toLocaleDateString()} · {Math.max(daysLeft, 0)} days left</Text></View>}
          <Text style={{ fontSize: 14, color: '#475569' }}>{opp.interestedCount || 0} people interested</Text>
        </View>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>About</Text>
        <Text style={{ fontSize: 15, color: '#475569', lineHeight: 22, marginBottom: 16 }}>{opp.description}</Text>
        {opp.requirements?.length && (
          <>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>Requirements</Text>
            <View style={{ marginBottom: 16 }}>
              {opp.requirements.map((r, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 }}>
                  <Text style={{ color: '#2563EB', fontWeight: '700', marginRight: 6, marginTop: 1 }}>✓</Text>
                  <Text style={{ fontSize: 14, color: '#475569' }}>{r}</Text>
                </View>
              ))}
            </View>
          </>
        )}
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>How to apply</Text>
        <View style={{ backgroundColor: '#EEF4FF', borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <Text style={{ fontSize: 15, color: '#0f172a' }}>{opp.howToApply}</Text>
          {opp.organization?.contactEmail && <Text style={{ fontSize: 14, color: '#2563EB', marginTop: 8 }}>Email: {opp.organization.contactEmail}</Text>}
          {opp.organization?.contactPhone && <Text style={{ fontSize: 14, color: '#2563EB', marginTop: 4 }}>Phone: {opp.organization.contactPhone}</Text>}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: opp.isFollowing ? '#f1f5f9' : '#1E3A8A', borderRadius: 12, padding: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={followOrg}>
          <Users size={16} color={opp.isFollowing ? '#475569' : '#fff'} style={{ marginRight: 6 }} />
          <Text style={{ color: opp.isFollowing ? '#475569' : '#fff', fontSize: 14, fontWeight: '700' }}>{opp.isFollowing ? 'Following' : 'Follow'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ flex: 1, backgroundColor: opp.isBookmarked ? '#1E3A8A' : '#fff', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: opp.isBookmarked ? '#1E3A8A' : '#e2e8f0', flexDirection: 'row', justifyContent: 'center' }} onPress={toggleBookmark}>
          <Bookmark size={16} color={opp.isBookmarked ? '#fff' : '#2563EB'} style={{ marginRight: 6 }} />
          <Text style={{ color: opp.isBookmarked ? '#fff' : '#2563EB', fontSize: 14, fontWeight: '700' }}>{opp.isBookmarked ? 'Saved' : 'Save'}</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={{ backgroundColor: opp.isInterested ? '#f1f5f9' : '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }} onPress={toggleInterest}>
        <Heart size={18} color={opp.isInterested ? '#2563EB' : '#fff'} style={{ marginRight: 8 }} />
        <Text style={{ color: opp.isInterested ? '#2563EB' : '#fff', fontSize: 16, fontWeight: '700' }}>{opp.isInterested ? 'Interest sent' : 'I am interested'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setReportOpen(true)} style={{ alignSelf: 'center', padding: 14, marginBottom: 20 }}>
        <Text style={{ color: '#2563EB', fontWeight: '700' }}>Report</Text>
      </TouchableOpacity>
      <Modal visible={reportOpen} transparent animationType="slide" onRequestClose={() => setReportOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(15,23,42,.58)' }}>
          <View style={{ padding: 20, borderRadius: 20, backgroundColor: '#FFFFFF' }}>
            <Text style={{ color: '#0F172A', fontSize: 21, fontWeight: '700' }}>Report this</Text>
            {[
              ['asked-for-money', 'Asked me for money'],
              ['false-information', 'False information'],
              ['offensive-content', 'Offensive content'],
              ['other', 'Other'],
            ].map(([value, label]) => (
              <TouchableOpacity key={value} onPress={() => setReportReason(value)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
                <Text style={{ color: reportReason === value ? '#2563EB' : '#94A3B8', fontWeight: '700' }}>{reportReason === value ? '●' : '○'}</Text>
                <Text style={{ color: '#475569' }}>{label}</Text>
              </TouchableOpacity>
            ))}
            <TextInput value={reportDetails} onChangeText={setReportDetails} placeholder="Details (optional)" multiline maxLength={1000} style={{ minHeight: 80, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, marginTop: 12, textAlignVertical: 'top' }} />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <TouchableOpacity onPress={() => setReportOpen(false)} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: '#1E3A8A' }}>
                <Text style={{ color: '#1E3A8A', fontWeight: '700' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={reporting} onPress={sendReport} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#1E3A8A', opacity: reporting ? 0.6 : 1 }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>{reporting ? 'Sending…' : 'Send report'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}