import React, { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Button, Loading, ErrorView } from '../components/ui';
import { useRecipes } from '../context/RecipesContext';
import { api } from '../api';
import { colors } from '../theme';

export default function RecipeDetailsScreen({ route, navigation }) {
  const { id } = route.params; // data received via route params
  const { getById, deleteRecipe, decorate } = useRecipes();
  const [fetched, setFetched] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const recipe = getById(id) || fetched;

  useEffect(() => {
    if (!getById(id)) {
      api.getRecipe(id).then((r) => setFetched(decorate([r])[0])).catch((e) => setError(e.message));
    }
  }, [id]);

  useEffect(() => { if (recipe) navigation.setOptions({ title: recipe.name }); }, [recipe?.name]);

  if (error && !recipe) return <ErrorView message={error} onRetry={() => navigation.goBack()} />;
  if (!recipe) return <Loading />;

  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  const instructions = Array.isArray(recipe.instructions) ? recipe.instructions : [];
  const minutes = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

  const remove = () =>
    Alert.alert('Delete recipe', `Delete "${recipe.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try { await deleteRecipe(id); navigation.goBack(); }
          catch (e) { Alert.alert('Error', e.message); setBusy(false); }
        },
      },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      {recipe.image ? <Image source={{ uri: recipe.image }} style={{ width: '100%', height: 240 }} /> : null}
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.ink }}>{recipe.name}</Text>
        <Text style={{ color: colors.muted, marginTop: 4 }}>
          {recipe.cuisine || 'Homemade'} · {recipe.difficulty || 'Easy'} · {recipe.servings || 1} servings · {minutes} min
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {(recipe.tags || []).map((t) => (
            <TouchableOpacity key={t} onPress={() => navigation.push('TagRecipes', { tag: t })} style={{ backgroundColor: colors.pine, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 }}>
              <Text style={{ color: '#fff' }}>#{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontSize: 18, fontWeight: '700', marginTop: 22, marginBottom: 8, color: colors.ink }}>Ingredients</Text>
        {ingredients.map((i, idx) => <Text key={idx} style={{ color: colors.ink, marginBottom: 4 }}>• {i}</Text>)}

        <Text style={{ fontSize: 18, fontWeight: '700', marginTop: 22, marginBottom: 8, color: colors.ink }}>Instructions</Text>
        {instructions.map((i, idx) => <Text key={idx} style={{ color: colors.ink, marginBottom: 8, lineHeight: 21 }}>{idx + 1}. {i}</Text>)}

        <View style={{ marginTop: 24 }}>
          <Button title="Edit recipe" onPress={() => navigation.navigate('RecipeForm', { id })} />
          <Button title="Delete recipe" variant="danger" onPress={remove} loading={busy} />
        </View>
      </View>
    </ScrollView>
  );
}
