import { useState } from 'react';
import { View, TextInput, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { useNavigation } from '@react-navigation/native';
import { Mail, Lock, User, Building, Check, Phone, Globe, Link } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext.jsx';

const normalizeUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const isValidHttpUrl = (value) => {
  try {
    const url = new URL(normalizeUrl(value));
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.');
  } catch {
    return false;
  }
};

const isLinkedInUrl = (value) => {
  if (!isValidHttpUrl(value)) return false;
  try {
    return /(^|\.)linkedin\.com$/i.test(new URL(normalizeUrl(value)).hostname);
  } catch {
    return false;
  }
};

const normalizePhone = (value) => value.trim().replace(/[\s().-]/g, '');
const isValidPhone = (value) => /^\+[1-9]\d{7,14}$/.test(normalizePhone(value));

export default function RegisterOrgScreen() {
  const { registerOrganization } = useAuth();
  const navigation = useNavigation();
  const [values, setValues] = useState({ name: '', username: '', email: '', phone: '', password: '', organizationName: '', description: '', contactPhone: '', contactEmail: '', website: '', linkedin: '', emergencyContact: '', address: '' });
  const [contactMethod, setContactMethod] = useState('email');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <View style={{ flex: 1, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ alignItems: 'center' }}>
          <Check size={48} color="#16a34a" />
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#0f172a', marginTop: 16 }}>Thanks for joining us</Text>
          <Text style={{ fontSize: 15, color: '#475569', marginTop: 8, textAlign: 'center' }}>Your organization registration is waiting for approval.</Text>
        </View>
        <TouchableOpacity style={{ marginTop: 24, backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center' }} onPress={() => navigation.navigate('Login')}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Go to log in</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const submit = async (e) => {
    if (e) e.preventDefault();
    setError('');
    const accountContact = values[contactMethod].trim();
    if (!values.name.trim() || !accountContact || !values.password || !values.organizationName.trim()) return setError('Please complete all required fields.');
    if (contactMethod === 'email' && !/^\S+@\S+\.\S+$/.test(accountContact)) return setError('Enter a valid email address.');
    if (contactMethod === 'phone' && !isValidPhone(accountContact)) return setError('Enter a phone number with its country code, such as +254 700 000 000.');
    if (values.contactEmail && !/^\S+@\S+\.\S+$/.test(values.contactEmail)) return setError('Contact email must be valid.');
    if (values.website && !isValidHttpUrl(values.website)) return setError('Enter a valid website link.');
    if (values.linkedin && !isLinkedInUrl(values.linkedin)) return setError('Enter a valid LinkedIn link.');
    if (values.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const organizationDetails = { ...values };
      delete organizationDetails.email;
      delete organizationDetails.phone;
      await registerOrganization({
        ...organizationDetails,
        username: values.username.trim().toLowerCase() || undefined,
        [contactMethod]: contactMethod === 'phone' ? normalizePhone(accountContact) : accountContact.toLowerCase(),
        contactEmail: values.contactEmail.trim(),
        contactPhone: values.contactPhone.trim(),
        website: normalizeUrl(values.website),
        linkedin: normalizeUrl(values.linkedin),
        emergencyContact: values.emergencyContact.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const field = (label, icon, value, onChange, placeholder, secure, inputProps = {}) => {
    const FieldIcon = icon;
    return (
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 6 }}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#fff' }}>
          {FieldIcon ? <FieldIcon size={18} color="#64748b" style={{ marginHorizontal: 12 }} /> : null}
          <TextInput style={{ flex: 1, padding: 14, fontSize: 15, color: '#0f172a' }} value={value} onChangeText={onChange} placeholder={placeholder} secureTextEntry={secure} {...inputProps} />
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#EEF4FF' }}>
      <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 20 }}>
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: '#2563EB', marginBottom: 8 }}>WorkLinkHub</Text>
          <Text style={{ fontSize: 16, color: '#475569' }}>Connect your organization</Text>
        </View>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 24 }}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>Register organization</Text>
          <Text style={{ fontSize: 15, color: '#475569', marginBottom: 24 }}>Share opportunities with the Kakuma community.</Text>
          {error && <Text style={{ color: '#dc2626', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{error}</Text>}
          {field('Your name', User, values.name, (t) => setValues({ ...values, name: t }), 'Jane Doe', false)}
          {field('Username (optional)', User, values.username, (t) => setValues({ ...values, username: t }), 'myorg', false, { autoCapitalize: 'none', autoCorrect: false })}
          <Text style={{ color: '#64748b', fontSize: 12, marginTop: -12, marginBottom: 12 }}>Optional. We'll create one from your name if left blank.</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
            {[
              ['email', 'Use email'],
              ['phone', 'Use phone'],
            ].map(([method, label]) => (
              <TouchableOpacity key={method} onPress={() => setContactMethod(method)} accessibilityRole="button" accessibilityState={{ selected: contactMethod === method }} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: contactMethod === method ? '#1E3A8A' : '#E2E8F0', backgroundColor: contactMethod === method ? '#1E3A8A' : '#fff' }}>
                <Text style={{ color: contactMethod === method ? '#fff' : '#475569', fontWeight: '700' }}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {contactMethod === 'email'
            ? field('Account email', Mail, values.email, (t) => setValues({ ...values, email: t }), 'you@example.com', false, { keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false })
            : <>{field('Account phone number', Phone, values.phone, (t) => setValues({ ...values, phone: t }), '+254 700 000 000', false, { keyboardType: 'phone-pad' })}<Text style={{ color: '#64748b', fontSize: 12, marginTop: -12, marginBottom: 12 }}>Include your country code. This number is not SMS-verified.</Text></>}
          {field('Password', Lock, values.password, (t) => setValues({ ...values, password: t }), '••••••••', show)}
          {field('Organization name', Building, values.organizationName, (t) => setValues({ ...values, organizationName: t }), 'Community Garden Co-op', false)}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 6 }}>What does your organization do?</Text>
            <TextInput style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 14, fontSize: 15, color: '#0f172a', minHeight: 80, textAlignVertical: 'top' }} value={values.description} onChangeText={(t) => setValues({ ...values, description: t })} placeholder="e.g. We train youth in digital skills…" />
          </View>
          <View style={{ marginTop: 8, marginBottom: 16 }}>
            <Text style={{ fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 5 }}>Organization contact details</Text>
            <Text style={{ fontSize: 13, color: '#64748b' }}>These details help us review your organization and stay in touch.</Text>
          </View>
          {field('Organization email', Mail, values.contactEmail, (t) => setValues({ ...values, contactEmail: t }), 'office@example.org', false, { keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false })}
          {field('Organization phone', Phone, values.contactPhone, (t) => setValues({ ...values, contactPhone: t }), '+254 700 000 000', false, { keyboardType: 'phone-pad' })}
          {field('Website link', Globe, values.website, (t) => setValues({ ...values, website: t }), 'example.org', false, { keyboardType: 'url', autoCapitalize: 'none', autoCorrect: false })}
          {field('LinkedIn link', Link, values.linkedin, (t) => setValues({ ...values, linkedin: t }), 'linkedin.com/company/example', false, { keyboardType: 'url', autoCapitalize: 'none', autoCorrect: false })}
          {field('Emergency contact (name and phone)', Phone, values.emergencyContact, (t) => setValues({ ...values, emergencyContact: t }), 'Jane Doe, +254 700 000 000', false)}
          <TouchableOpacity style={{ backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, opacity: loading ? 0.6 : 1 }} onPress={submit} disabled={loading}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{loading ? 'Sending…' : 'Send for approval'}</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ color: '#475569', fontSize: 14 }}>Already have an account? </Text>
            <Text style={{ color: '#2563EB', fontWeight: '600', marginHorizontal: 4 }}>Log in</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
