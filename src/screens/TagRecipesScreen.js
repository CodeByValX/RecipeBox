import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, FlatList, RefreshControl } from 'react-native';
import RecipeCard from '../components/RecipeCard';
import { Loading, ErrorView, Empty } from '../components/ui';
import { useRecipes } from '../context/RecipesContext';
import { api } from '../api';
import { colors } from '../theme';

const hasTag = (recipe, tag) => (recipe.tags || []).some((t) => String(t).toLowerCase() === String(tag).toLowerCase());

export default function TagRecipesScreen({ route, navigation }) {
  const { tag } = route.params;
  const { decorate, recipes } = useRecipes();
  const [serverItems, setServerItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (isRefresh) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try { setServerItems(decorate(await api.getByTag(tag))); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, [tag, decorate]);

  // Local creates and edits are not stored by DummyJSON, so merge them in after the fetch.
  const items = useMemo(() => {
    const fromServer = serverItems.filter((r) => hasTag(r, tag));
    const extras = recipes.filter((r) => hasTag(r, tag) && !fromServer.some((s) => s.id === r.id));
    return [...extras, ...fromServer];
  }, [recipes, serverItems, tag]);

  useEffect(() => { navigation.setOptions({ title: `#${tag}` }); load(false); }, [tag]);

  if (loading) return <Loading />;
  if (error && !items.length) return <ErrorView message={error} onRetry={() => load(false)} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={items}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        renderItem={({ item }) => <RecipeCard recipe={item} onPress={() => navigation.push('RecipeDetails', { id: item.id })} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.pine]} />}
        ListEmptyComponent={<Empty text="No recipes with this tag." />}
      />
    </View>
  );
}
