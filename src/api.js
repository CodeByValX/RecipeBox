// Simulated backend: DummyJSON (https://dummyjson.com) - login, users, recipes
const BASE = 'https://dummyjson.com';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (e) {
    throw new Error('No internet connection. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  login: (username, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, expiresInMins: 60 }),
    }),
  register: (user) => request('/users/add', { method: 'POST', body: JSON.stringify(user) }),
  getRecipes: () => request('/recipes?limit=0').then((d) => d.recipes),
  getRecipe: (id) => request(`/recipes/${id}`),
  getByTag: (tag) => request(`/recipes/tag/${encodeURIComponent(tag)}`).then((d) => d.recipes),
  createRecipe: (body) => request('/recipes/add', { method: 'POST', body: JSON.stringify(body) }),
  updateRecipe: (id, body) => request(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteRecipe: (id) => request(`/recipes/${id}`, { method: 'DELETE' }),
};
