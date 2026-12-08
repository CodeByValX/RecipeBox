import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { api } from '../api';

const RecipesContext = createContext(null);
export const useRecipes = () => useContext(RecipesContext);

// DummyJSON does not persist writes, so changes are kept in a local overlay
// (created / edited / deleted) and re-applied after every fetch or refresh.
export function RecipesProvider({ children }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const overlay = useRef({ created: [], edited: {}, deleted: new Set() });

  const decorate = useCallback((list) => {
    const o = overlay.current;
    return list.filter((r) => !o.deleted.has(r.id)).map((r) => ({ ...r, ...(o.edited[r.id] || {}) }));
  }, []);

  const load = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const server = await api.getRecipes();
      const o = overlay.current;
      setRecipes([...o.created.filter((r) => !o.deleted.has(r.id)).map((r) => ({ ...r, ...(o.edited[r.id] || {}) })), ...decorate(server)]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [decorate]);

  const addRecipe = async (data) => {
    const res = await api.createRecipe(data); // POST (simulated)
    const item = { ...data, ...res, id: `local-${Date.now()}`, local: true, rating: 0, reviewCount: 0 };
    overlay.current.created.unshift(item);
    setRecipes((prev) => [item, ...prev]);
    return item;
  };

  const updateRecipe = async (id, data) => {
    if (!String(id).startsWith('local-')) await api.updateRecipe(id, data); // PUT (simulated)
    overlay.current.edited[id] = { ...(overlay.current.edited[id] || {}), ...data };
    overlay.current.created = overlay.current.created.map((r) => (r.id === id ? { ...r, ...data } : r));
    setRecipes((prev) => prev.map((r) => (r.id === id ? { ...r, ...data } : r)));
  };

  const deleteRecipe = async (id) => {
    if (!String(id).startsWith('local-')) await api.deleteRecipe(id); // DELETE (simulated)
    overlay.current.deleted.add(id);
    setRecipes((prev) => prev.filter((r) => r.id !== id));
  };

  const getById = (id) => recipes.find((r) => r.id === id);

  return (
    <RecipesContext.Provider value={{ recipes, loading, refreshing, error, load, refresh: () => load(true), addRecipe, updateRecipe, deleteRecipe, getById, decorate }}>
      {children}
    </RecipesContext.Provider>
  );
}
