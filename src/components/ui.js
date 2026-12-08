import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

export function Field({ label, error, style, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        style={[s.input, props.multiline && { minHeight: 96, textAlignVertical: 'top' }, !!error && { borderColor: colors.danger }, style]}
        {...props}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

export function Button({ title, onPress, loading, variant = 'primary', disabled }) {
  const bg = variant === 'primary' ? colors.pine : variant === 'danger' ? colors.danger : 'transparent';
  const fg = variant === 'ghost' ? colors.pine : '#fff';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      style={[s.btn, { backgroundColor: bg, borderColor: variant === 'ghost' ? colors.pine : bg, opacity: loading || disabled ? 0.6 : 1 }]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{title}</Text>}
    </TouchableOpacity>
  );
}

export function Segmented({ label, options, value, onChange }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {options.map((o) => (
          <TouchableOpacity key={o} onPress={() => onChange(o)} style={[s.seg, value === o && { backgroundColor: colors.pine, borderColor: colors.pine }]}>
            <Text style={{ color: value === o ? '#fff' : colors.ink, fontWeight: '600' }}>{o}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export const Loading = () => (
  <View style={[s.center, { backgroundColor: colors.bg }]}><ActivityIndicator size="large" color={colors.pine} /></View>
);

export const ErrorView = ({ message, onRetry }) => (
  <View style={[s.center, { backgroundColor: colors.bg }]}>
    <Text style={{ color: colors.danger, textAlign: 'center', marginBottom: 12 }}>{message}</Text>
    <Button title="Try again" onPress={onRetry} variant="ghost" />
  </View>
);

export const Empty = ({ text }) => (
  <View style={s.center}><Text style={{ color: colors.muted, textAlign: 'center' }}>{text}</Text></View>
);

const s = StyleSheet.create({
  label: { fontWeight: '600', color: colors.ink, marginBottom: 6 },
  input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.ink },
  error: { color: colors.danger, marginTop: 4, fontSize: 13 },
  btn: { borderWidth: 1.5, borderRadius: radius.sm, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  btnText: { fontSize: 16, fontWeight: '700' },
  seg: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
});
