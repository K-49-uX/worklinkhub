import { useState } from 'react';
import { View, TextInput, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform, Alert } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { useNavigation } from '@react-navigation/native';
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext.jsx';

const normalizePhone = (value) => value.trim().replace(/[\s().-]/g, '');
const validPhone = (value) => /^\+[1-9]\d{7,14}$/.test(normalizePhone(value));

export default function RegisterScreen() {
  const { register, user } = useAuth();
  const navigation = useNavigation();
  const [values, setValues] = useState({ name: '', username: '', email: '', phone: '', password: '' });
  const [contactMethod, setContactMethod] = useState('email');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return null;

  const submit = async (e) => {
    if (e) e.preventDefault();
    setError('');
    const identifier = values[contactMethod].trim();
    if (!values.name.trim() || !identifier || !values.password) return setError('Please complete all required fields.');
    if (contactMethod === 'email' && !/^\S+@\S+\.\S+$/.test(identifier)) return setError('Enter a valid email address.');
    if (contactMethod === 'phone' && !validPhone(identifier)) return setError('Enter a phone number with its country code, such as +254 700 000 000.');
    if (values.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await register({ name: values.name.trim(), username: values.username.trim().toLowerCase() || undefined, password: values.password, [contactMethod]: contactMethod === 'phone' ? normalizePhone(identifier) : identifier.toLowerCase() });
      Alert.alert('Welcome to WorkLinkHub!', 'Welcome to WorkLinkHub!');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account. Please try again.');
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
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: '#2563EB', marginBottom: 8 }}>WorkLinkHub</Text>
          <Text style={{ fontSize: 16, color: '#475569' }}>Create your free account</Text>
        </View>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 24 }}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>Create account</Text>
          <Text style={{ fontSize: 15, color: '#475569', marginBottom: 24 }}>Share your skills and discover what is possible.</Text>
          {error && <Text style={{ color: '#dc2626', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{error}</Text>}
          {field('Your name', User, values.name, (t) => setValues({ ...values, name: t }), 'John Doe', false)}
          {field('Username (optional)', User, values.username, (t) => setValues({ ...values, username: t }), 'johndoe', false, { autoCapitalize: 'none', autoCorrect: false })}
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
            ? field('Email address', Mail, values.email, (t) => setValues({ ...values, email: t }), 'you@example.com', false, { keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false })
            : <>{field('Phone number', Phone, values.phone, (t) => setValues({ ...values, phone: t }), '+254 700 000 000', false, { keyboardType: 'phone-pad' })}<Text style={{ color: '#64748b', fontSize: 12, marginTop: -12, marginBottom: 12 }}>Include your country code. This number is not SMS-verified.</Text></>}
          {field('Password', Lock, values.password, (t) => setValues({ ...values, password: t }), '••••••••', show)}
          <TouchableOpacity style={{ backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, opacity: loading ? 0.6 : 1 }} onPress={submit} disabled={loading}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{loading ? 'Creating…' : 'Create account'}</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ color: '#475569', fontSize: 14 }}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} accessibilityRole="button">
              <Text style={{ color: '#2563EB', fontWeight: '600', marginHorizontal: 4 }}>Log in</Text>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
            <Text style={{ color: '#475569', fontSize: 14 }}>Are you an organization? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('RegisterOrg')} accessibilityRole="button">
              <Text style={{ color: '#2563EB', fontWeight: '600', marginHorizontal: 4 }}>Register your organization</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
