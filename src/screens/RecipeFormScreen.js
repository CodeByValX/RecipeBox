import React, { useEffect, useState } from 'react';
import { View, Text, Image, Switch, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import Slider from '@react-native-community/slider';
import * as ImagePicker from 'expo-image-picker';
import { Field, Button, Segmented } from '../components/ui';
import { useRecipes } from '../context/RecipesContext';
import { validateForm, required, minLength, minLines } from '../validation';
import { colors } from '../theme';

const schema = {
  name: [required('Name'), minLength('Name', 3)],
  ingredients: [required('Ingredients'), minLines('Ingredients', 2)],
  instructions: [required('Instructions'), minLength('Instructions', 10)],
};

export default function RecipeFormScreen({ route, navigation }) {
  const { id } = route.params || {}; // present = edit mode
  const { getById, addRecipe, updateRecipe } = useRecipes();
  const existing = id ? getById(id) : null;

  const [v, setV] = useState({
    name: existing?.name ?? '',
    cuisine: existing?.cuisine ?? '',
    ingredients: existing?.ingredients?.join('\n') ?? '',
    instructions: existing?.instructions?.join('\n') ?? '',
    prep: existing?.prepTimeMinutes ?? 20,
    difficulty: existing?.difficulty ?? 'Easy',
    vegetarian: existing?.tags?.includes('vegetarian') ?? false,
    image: existing?.image ?? null,
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (val) => setV((p) => ({ ...p, [k]: val }));

  useEffect(() => { navigation.setOptions({ title: id ? 'Edit recipe' : 'New recipe' }); }, [id]);

  // Native feature: camera / gallery
  const pick = async (useCamera) => {
    try {
      const perm = useCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return Alert.alert('Permission needed', 'Please allow access to add a photo.');
      const opts = { mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [4, 3] };
      const res = useCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
      if (!res.canceled) set('image')(res.assets[0].uri);
    } catch (err) {
      Alert.alert('Photo error', err.message);
    }
  };

  const submit = async () => {
    const e = validateForm(v, schema);
    setErrors(e);
    if (Object.keys(e).length) return;
    const lines = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean);
    const tags = (existing?.tags || []).filter((t) => t !== 'vegetarian');
    if (v.vegetarian) tags.push('vegetarian');
    const body = {
      name: v.name.trim(), cuisine: v.cuisine.trim(), ingredients: lines(v.ingredients), instructions: lines(v.instructions),
      prepTimeMinutes: v.prep, cookTimeMinutes: existing?.cookTimeMinutes ?? 0, servings: existing?.servings ?? 2,
      difficulty: v.difficulty, tags, image: v.image,
    };
    setBusy(true);
    try {
      if (id) { await updateRecipe(id, body); navigation.goBack(); }
      else { const item = await addRecipe(body); navigation.replace('RecipeDetails', { id: item.id }); }
    } catch (err) {
      Alert.alert('Error', err.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        {v.image ? <Image source={{ uri: v.image }} style={{ width: '100%', height: 190, borderRadius: 12, marginBottom: 10 }} /> : null}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          <View style={{ flex: 1 }}><Button title="Take photo" variant="ghost" onPress={() => pick(true)} /></View>
          <View style={{ flex: 1 }}><Button title="Gallery" variant="ghost" onPress={() => pick(false)} /></View>
        </View>

        <Field label="Name" value={v.name} onChangeText={set('name')} error={errors.name} />
        <Field label="Cuisine (optional)" value={v.cuisine} onChangeText={set('cuisine')} />
        <Field label="Ingredients (one per line)" value={v.ingredients} onChangeText={set('ingredients')} multiline error={errors.ingredients} />
        <Field label="Instructions (one step per line)" value={v.instructions} onChangeText={set('instructions')} multiline error={errors.instructions} />

        <Text style={{ fontWeight: '600', color: colors.ink }}>Prep time: {v.prep} min</Text>
        <Slider minimumValue={5} maximumValue={120} step={5} value={v.prep} onValueChange={set('prep')} minimumTrackTintColor={colors.pine} thumbTintColor={colors.saffron} style={{ marginBottom: 14, height: 40 }} />

        <Segmented label="Difficulty" options={['Easy', 'Medium', 'Hard']} value={v.difficulty} onChange={set('difficulty')} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <Text style={{ fontWeight: '600', color: colors.ink }}>Vegetarian</Text>
          <Switch value={v.vegetarian} onValueChange={set('vegetarian')} trackColor={{ true: colors.pine }} thumbColor={colors.saffron} />
        </View>

        <Button title={id ? 'Save changes' : 'Create recipe'} onPress={submit} loading={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
