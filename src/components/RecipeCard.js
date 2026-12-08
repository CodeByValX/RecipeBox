import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

export default function RecipeCard({ recipe, onPress }) {
  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.85}>
      {recipe.image ? <Image source={{ uri: recipe.image }} style={s.img} /> : <View style={[s.img, { backgroundColor: colors.line }]} />}
      <View style={s.body}>
        <Text style={s.title} numberOfLines={2}>{recipe.name}</Text>
        <Text style={s.meta}>{recipe.cuisine || 'Homemade'} · {recipe.difficulty}</Text>
        <Text style={s.meta}>{(recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0)} min · ★ {recipe.rating ?? 0}</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.md, marginBottom: 12, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  img: { width: 96, height: 96 },
  body: { flex: 1, padding: 12, justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  meta: { color: colors.muted, fontSize: 13 },
});
