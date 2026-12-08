import React, { useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, TextInput, TouchableOpacity, Text } from 'react-native';
import RecipeCard from '../components/RecipeCard';
import { Loading, ErrorView, Empty } from '../components/ui';
import { useRecipes } from '../context/RecipesContext';
import { colors } from '../theme';

export default function RecipeListScreen({ navigation }) {
  const { recipes, loading, refreshing, error, load, refresh } = useRecipes();
  const [q, setQ] = useState('');

  useEffect(() => { load(); }, [load]);

  if (loading) return <Loading />;
  if (error && !recipes.length) return <ErrorView message={error} onRetry={() => load()} />;

  const data = recipes.filter((r) => (r.name || '').toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TextInput
        value={q} onChangeText={setQ} placeholder="Search recipes..." placeholderTextColor={colors.muted}
        style={{ margin: 16, marginBottom: 4, backgroundColor: colors.card, borderRadius: 8, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 12, paddingVertical: 10 }}
      />
      {!!error && (
        <Text style={{ color: colors.danger, textAlign: 'center', marginHorizontal: 16, marginBottom: 4 }}>{error}</Text>
      )}
      <FlatList
        data={data}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 96, flexGrow: 1 }}
        renderItem={({ item }) => <RecipeCard recipe={item} onPress={() => navigation.navigate('RecipeDetails', { id: item.id })} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.pine]} />}
        ListEmptyComponent={<Empty text={q ? 'No recipes match your search.' : 'No recipes yet. Tap + to add one!'} />}
      />
      <TouchableOpacity
        onPress={() => navigation.navigate('RecipeForm', {})}
        style={{ position: 'absolute', right: 20, bottom: 24, width: 58, height: 58, borderRadius: 29, backgroundColor: colors.saffron, alignItems: 'center', justifyContent: 'center', elevation: 5 }}
      >
        <Text style={{ fontSize: 30, color: colors.ink, marginTop: -2 }}>+</Text>
      </TouchableOpacity>
    </View>
  );
}
