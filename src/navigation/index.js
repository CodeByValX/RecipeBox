import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components/ui';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import RecipeListScreen from '../screens/RecipeListScreen';
import RecipeDetailsScreen from '../screens/RecipeDetailsScreen';
import TagRecipesScreen from '../screens/TagRecipesScreen';
import RecipeFormScreen from '../screens/RecipeFormScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { colors } from '../theme';

const Root = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();
const RecipesStack = createNativeStackNavigator();

const headerStyle = { headerStyle: { backgroundColor: colors.pine }, headerTintColor: '#fff' };

function RecipesNavigator() {
  return (
    <RecipesStack.Navigator screenOptions={headerStyle}>
      <RecipesStack.Screen name="RecipeList" component={RecipeListScreen} options={{ title: 'RecipeBox' }} />
      <RecipesStack.Screen name="RecipeDetails" component={RecipeDetailsScreen} />
      <RecipesStack.Screen name="TagRecipes" component={TagRecipesScreen} />
      <RecipesStack.Screen name="RecipeForm" component={RecipeFormScreen} />
    </RecipesStack.Navigator>
  );
}

const icon = (e) => ({ color }) => <Text style={{ fontSize: 20, color }}>{e}</Text>;

function MainTabs() {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.pine }}>
      <Tabs.Screen name="Recipes" component={RecipesNavigator} options={{ tabBarIcon: icon('🍲') }} />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: icon('👤'), headerShown: true, ...headerStyle }} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />; // waiting for auto-login check

  return (
    <NavigationContainer key={user ? 'app' : 'auth'}>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Root.Screen name="Main" component={MainTabs} />
        ) : (
          <>
            <Root.Screen name="Login" component={LoginScreen} />
            <Root.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
