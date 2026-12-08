import React, { useState } from 'react';
import { Text, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Field, Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { validateForm, required, minLength, email, hasDigit, alphanumeric } from '../validation';
import { colors } from '../theme';

const schema = {
  username: [required('Username'), minLength('Username', 3), alphanumeric('Username')],
  email: [required('Email'), email],
  password: [required('Password'), minLength('Password', 6), hasDigit('Password')],
};

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setValues((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    const e = validateForm(values, schema);
    if (!e.password && values.password !== values.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await register(values);
    } catch (err) {
      Alert.alert('Registration failed', err.message);
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
          <Text style={{ fontSize: 30, fontWeight: '800', color: colors.pine, marginBottom: 24 }}>Create account</Text>
          <Field label="Username" value={values.username} onChangeText={set('username')} autoCapitalize="none" error={errors.username} />
          <Field label="Email" value={values.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" error={errors.email} />
          <Field label="Password" value={values.password} onChangeText={set('password')} secureTextEntry error={errors.password} />
          <Field label="Confirm password" value={values.confirm} onChangeText={set('confirm')} secureTextEntry error={errors.confirm} />
          <Button title="Register" onPress={submit} loading={busy} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 18, alignItems: 'center' }}>
            <Text style={{ color: colors.pine, fontWeight: '600' }}>Already have an account? Log in</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
