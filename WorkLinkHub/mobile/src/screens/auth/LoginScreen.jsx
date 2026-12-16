import { useState } from 'react';
import { View, TextInput, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import Text from '../../components/ThemedText.jsx';
import { useNavigation } from '@react-navigation/native';
import { Eye, EyeOff, User, Lock } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext.jsx';

export default function LoginScreen() {
  const { login, user } = useAuth();
  const navigation = useNavigation();
  const [values, setValues] = useState({ identifier: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return null;

  const submit = async (e) => {
    if (e) e.preventDefault();
    setError('');
    if (!values.identifier || !values.password) return setError('Please complete all required fields.');
    setLoading(true);
    try {
      await login({ identifier: values.identifier.trim(), password: values.password });
    } catch (err) {
      setError(err.response?.data?.message || (err.request ? 'No internet connection. Please check and try again.' : 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#EEF4FF' }}>
      <ScrollView style={{ flexGrow: 1 }} contentContainerStyle={{ padding: 20 }}>
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: '#2563EB', marginBottom: 8 }}>WorkLinkHub</Text>
          <Text style={{ fontSize: 16, color: '#475569' }}>Opportunities, closer to you</Text>
        </View>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 24 }}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 8 }}>Welcome back</Text>
          <Text style={{ fontSize: 15, color: '#475569', marginBottom: 24 }}>Log in to find opportunities close to you.</Text>
          {error && <Text style={{ color: '#dc2626', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{error}</Text>}
          <View style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Email, phone, or username</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#fff' }}>
              <User size={18} color="#64748b" style={{ marginHorizontal: 12 }} />
              <TextInput style={{ flex: 1, padding: 14, fontSize: 15, color: '#0f172a' }} value={values.identifier} onChangeText={(t) => setValues({ ...values, identifier: t })} placeholder="email, phone, or username" keyboardType="default" autoCapitalize="none" autoCorrect={false} autoComplete="username" />
            </View>
          </View>
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Password</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#fff' }}>
              <Lock size={18} color="#64748b" style={{ marginHorizontal: 12 }} />
              <TextInput style={{ flex: 1, padding: 14, fontSize: 15, color: '#0f172a' }} value={values.password} onChangeText={(t) => setValues({ ...values, password: t })} placeholder="••••••••" secureTextEntry={!show} autoComplete="current-password" />
              <TouchableOpacity style={{ padding: 12 }} onPress={() => setShow((s) => !s)}>
                {show ? <EyeOff size={18} color="#64748b" /> : <Eye size={18} color="#64748b" />}
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity style={{ backgroundColor: '#1E3A8A', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, opacity: loading ? 0.6 : 1 }} onPress={submit} disabled={loading}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{loading ? 'Logging in…' : 'Log in'}</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ color: '#475569', fontSize: 14 }}>New to WorkLinkHub? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')} accessibilityRole="button">
              <Text style={{ color: '#2563EB', fontWeight: '600', marginHorizontal: 4 }}>Create an account</Text>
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
