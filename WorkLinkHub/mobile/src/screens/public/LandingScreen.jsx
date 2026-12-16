import { View, TouchableOpacity, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import Text from '../../components/ThemedText.jsx';

// The supplied artwork is represented as a scalable SVG so it stays crisp on
// different phone sizes. Keep its wording and blue wave design together here.
const artwork = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="bg" cx="50%" cy="48%" r="78%"><stop stop-color="#d5f2ff"/><stop offset=".58" stop-color="#82cafa"/><stop offset="1" stop-color="#168fe2"/></radialGradient>
    <linearGradient id="shade" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#0284c7" stop-opacity=".12"/></linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <rect width="1024" height="1024" fill="url(#shade)"/>
  <g fill="none" stroke="#e5f7ff" stroke-width="3" opacity=".28">
    <ellipse cx="515" cy="512" rx="450" ry="420"/><ellipse cx="515" cy="512" rx="390" ry="360"/>
    <ellipse cx="515" cy="512" rx="330" ry="300"/><ellipse cx="515" cy="512" rx="270" ry="240"/>
    <path d="M0 165 Q150 300 310 278 T610 280"/><path d="M1024 650 Q850 810 670 770 T400 795"/>
  </g>
  <g fill="#062b83" font-family="Georgia,serif" font-weight="bold" text-anchor="middle">
    <text x="512" y="370" font-size="53" textLength="870" lengthAdjust="spacingAndGlyphs">ORGANIZATIONS TOGETHER</text>
    <text x="512" y="565" font-family="Arial,sans-serif" font-size="245">4</text>
    <text x="612" y="565" font-size="94">A</text>
    <text x="512" y="650" font-size="53" textLength="720" lengthAdjust="spacingAndGlyphs">COMMON PURPOSE</text>
  </g>
  <g stroke="#062b83" stroke-width="5" stroke-linecap="round"><path d="M172 495h238"/><path d="M615 495h238"/></g>
</svg>`;

export default function LandingScreen() {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const imageHeight = Math.min(height * 0.69, width * 1.06);

  return (
    <View style={{ flex: 1, backgroundColor: '#eff8ff', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24, justifyContent: 'center' }}>
      <View accessibilityLabel="Organizations together for a common purpose" style={{ width: '100%', height: imageHeight, borderRadius: 20, overflow: 'hidden', backgroundColor: '#69baf1', borderWidth: 1, borderColor: '#dbeafe' }}>
        <SvgXml xml={artwork} width="100%" height="100%" />
      </View>
      <Text style={{ color: '#1e3a8a', fontSize: 17, fontWeight: '700', textAlign: 'center', marginTop: 22, marginBottom: 16 }}>
        Find jobs, training, and ways to contribute in Kakuma.
      </Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Get started"
        onPress={() => navigation.navigate('Home')}
        style={{ backgroundColor: '#1e3a8a', borderRadius: 14, minHeight: 56, alignItems: 'center', justifyContent: 'center', marginHorizontal: 8 }}
      >
        <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>Get started</Text>
      </TouchableOpacity>
    </View>
  );
}
