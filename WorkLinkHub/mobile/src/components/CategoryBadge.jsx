import { View } from 'react-native';
import Text from './ThemedText.jsx';

const CATEGORY_COLORS = {
  job: { backgroundColor: '#DBEAFE', color: '#2563EB' },
  training: { backgroundColor: '#EDE9FE', color: '#7C3AED' },
  volunteer: { backgroundColor: '#DCFCE7', color: '#16A34A' },
};

export default function CategoryBadge({ category }) {
  const key = String(category || '').toLowerCase();
  const palette = CATEGORY_COLORS[key] || { backgroundColor: '#EFF6FF', color: '#475569' };
  const label = key ? `${key[0].toUpperCase()}${key.slice(1)}` : 'Opportunity';

  return (
    <View style={{ alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: palette.backgroundColor }}>
      <Text style={{ color: palette.color, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}
