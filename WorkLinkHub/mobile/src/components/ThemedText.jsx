import React from 'react';
import { StyleSheet, Text as NativeText } from 'react-native';

function getFont(style) {
  const flattened = StyleSheet.flatten(style) || {};
  const size = Number(flattened.fontSize || 15);
  const weight = String(flattened.fontWeight || '400');

  if (size >= 18 && weight !== '400' && weight !== 'normal') {
    return weight === '600' ? 'Poppins_600SemiBold' : 'Poppins_700Bold';
  }
  if (weight === '600' || weight === '500') return 'Nunito_600SemiBold';
  if (weight !== '400' && weight !== 'normal') return 'Nunito_700Bold';
  return 'Nunito_400Regular';
}

export default function ThemedText({ style, ...props }) {
  return <NativeText {...props} style={[{ fontFamily: getFont(style) }, style]} />;
}
