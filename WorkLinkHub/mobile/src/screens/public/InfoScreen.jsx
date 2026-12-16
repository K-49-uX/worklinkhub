import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import api from '../../api/axios.js';
import { footerPages, publicPages } from '../../content/publicPages.js';
import { colors } from '../../theme.js';

const EMPTY_FORM = { name: '', contact: '', message: '' };

export default function InfoScreen({ navigation, route }) {
  const page = route.params?.page || 'about';
  const content = publicPages[page];
  const [organizations, setOrganizations] = useState([]);
  const [loadingOrganizations, setLoadingOrganizations] = useState(false);
  const [values, setValues] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (page !== 'team') return undefined;
    let active = true;
    setLoadingOrganizations(true);
    api.get('/public/organizations').then(({ data }) => {
      if (active) setOrganizations(data);
    }).catch(() => {
      if (active) setError('Could not load verified organizations. Please try again later.');
    }).finally(() => {
      if (active) setLoadingOrganizations(false);
    });
    return () => { active = false; };
  }, [page]);

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const sendMessage = async () => {
    setSending(true);
    setSent(false);
    setError('');
    try {
      await api.post('/support/messages', values);
      setValues(EMPTY_FORM);
      setSent(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (!content) return null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 18 }}>
      <View style={{ padding: 20, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white }}>
        <Text style={{ color: colors.brand, fontSize: 13, fontWeight: '700', letterSpacing: 1, marginBottom: 8 }}>WORKLINKHUB KAKUMA</Text>
        <Text style={{ color: colors.heading, fontSize: 24, fontWeight: '700', marginBottom: 12 }}>{content.title}</Text>
        {content.intro && <Text style={{ color: colors.body, fontSize: 15, lineHeight: 23, marginBottom: 14 }}>{content.intro}</Text>}
        {page === 'contact' && <Text style={{ color: colors.body, fontSize: 15, lineHeight: 22, marginBottom: 16 }}>Email and phone support details are not listed yet. We are online only for now; use this form to reach the platform administrator.</Text>}
        {content.sections?.map((section) => (
          <View key={section.title || section.list?.[0]} style={{ marginTop: 16 }}>
            {section.title && <Text style={{ color: colors.heading, fontSize: 18, fontWeight: '700', marginBottom: 8 }}>{section.title}</Text>}
            {section.paragraphs?.map((paragraph) => <Text key={paragraph} style={{ color: colors.body, fontSize: 15, lineHeight: 22, marginBottom: 8 }}>{paragraph}</Text>)}
            {section.list?.map((item, index) => <Text key={item} style={{ color: colors.body, fontSize: 15, lineHeight: 22, marginBottom: 8 }}>{index + 1}. {item}</Text>)}
            {page === 'team' && section.title === 'Our partners' && (loadingOrganizations
              ? <ActivityIndicator color={colors.brand} />
              : organizations.length
                ? organizations.map((organization) => (
                  <View key={organization._id} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.border }}>
                    <Text style={{ color: colors.heading, fontWeight: '700' }}>{organization.name}</Text>
                    <Text style={{ color: colors.success, fontSize: 13, fontWeight: '700' }}>Verified</Text>
                    {!!organization.description && <Text style={{ color: colors.body, marginTop: 3 }}>{organization.description}</Text>}
                  </View>
                ))
                : <Text style={{ color: colors.muted }}>No verified organizations are listed yet.</Text>
            )}
          </View>
        ))}
        {page === 'help' && footerPages.map(([label, target]) => (
          <TouchableOpacity key={target} onPress={() => navigation.push('Info', { page: target })} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 1, borderColor: colors.border }}>
            <Text style={{ color: colors.brand, fontWeight: '700' }}>{label}</Text>
          </TouchableOpacity>
        ))}
        {page === 'help' && <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.brand, fontWeight: '700' }}>Alerts</Text></TouchableOpacity>}
        {page === 'contact' && (
          <View style={{ gap: 12, marginTop: 8 }}>
            {[
              ['Your name', 'name'],
              ['Your email or phone', 'contact'],
              ['Your message', 'message'],
            ].map(([label, key]) => (
              <View key={key}>
                <Text style={{ color: colors.body, fontSize: 14, fontWeight: '700', marginBottom: 6 }}>{label}</Text>
                <TextInput value={values[key]} onChangeText={(value) => update(key, value)} multiline={key === 'message'} maxLength={key === 'message' ? 3000 : key === 'name' ? 120 : 160} style={{ minHeight: key === 'message' ? 110 : 46, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, color: colors.heading, backgroundColor: colors.white, textAlignVertical: key === 'message' ? 'top' : 'center' }} />
              </View>
            ))}
            <TouchableOpacity disabled={sending || !values.name.trim() || !values.contact.trim() || !values.message.trim()} onPress={sendMessage} style={{ minHeight: 46, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.button, borderRadius: 12, opacity: sending ? 0.6 : 1 }}>
              <Text style={{ color: colors.white, fontWeight: '700' }}>{sending ? 'Sending…' : 'Send message'}</Text>
            </TouchableOpacity>
            {sent && <Text accessibilityRole="alert" style={{ color: colors.success, fontWeight: '700' }}>Thank you. We will reply as soon as we can.</Text>}
          </View>
        )}
        {!!error && <Text accessibilityRole="alert" style={{ color: colors.danger, marginTop: 12 }}>{error}</Text>}
      </View>
    </ScrollView>
  );
}
