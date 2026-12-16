import { useState } from 'react';
import { Alert, ScrollView, TouchableOpacity, View } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { colors } from '../../theme.js';

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete('/resident/account');
      await logout();
    } catch (error) {
      Alert.alert('Could not delete account', error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const confirmDelete = () => Alert.alert(
    'Delete your account?',
    'Your profile, follows, and saved items will be removed. This cannot be undone.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteAccount },
    ],
  );

  const confirmLogout = () => Alert.alert('Log out of WorkLinkHub?', '', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Log out', onPress: logout },
  ]);

  const action = (label, onPress, danger = false) => (
    <TouchableOpacity onPress={onPress} disabled={deleting} style={{ minHeight: 52, justifyContent: 'center', paddingHorizontal: 14, marginBottom: 10, borderWidth: 1, borderColor: danger ? colors.danger : colors.border, borderRadius: 12, backgroundColor: colors.white }}>
      <Text style={{ color: danger ? colors.danger : colors.brand, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 18 }}>
      <View style={{ padding: 18, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ color: colors.heading, fontSize: 24, fontWeight: '700', marginBottom: 16 }}>Settings</Text>
        {action('Notifications', () => navigation.navigate('Notifications'))}
        {action('Help', () => navigation.navigate('Info', { page: 'help' }))}
        {action(deleting ? 'Deleting account…' : 'Delete account', confirmDelete, true)}
        {action('Log out', confirmLogout)}
      </View>
    </ScrollView>
  );
}
