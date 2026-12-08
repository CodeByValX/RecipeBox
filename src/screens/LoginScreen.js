import React, { useState } from 'react';
import { Text, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Field, Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { validateForm, required, minLength } from '../validation';
import { colors } from '../theme';

const schema = { username: [required('Username')], password: [required('Password'), minLength('Password', 6)] };

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [values, setValues] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setValues((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    const e = validateForm(values, schema);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await login(values.username, values.password);
    } catch (err) {
      Alert.alert('Login failed', err.message);
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
          <Text style={{ fontSize: 34, fontWeight: '800', color: colors.pine }}>RecipeBox</Text>
          <Text style={{ color: colors.muted, marginBottom: 28 }}>Your pocket cookbook. Log in to continue.</Text>
          <Field label="Username" value={values.username} onChangeText={set('username')} autoCapitalize="none" error={errors.username} />
          <Field label="Password" value={values.password} onChangeText={set('password')} secureTextEntry error={errors.password} />
          <Button title="Log in" onPress={submit} loading={busy} />
          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: 18, alignItems: 'center' }}>
            <Text style={{ color: colors.pine, fontWeight: '600' }}>No account? Register</Text>
          </TouchableOpacity>
          <Text style={{ color: colors.muted, marginTop: 24, textAlign: 'center', fontSize: 12 }}>Demo account: emilys / emilyspass</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
