import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { RecipesProvider } from './src/context/RecipesContext';
import AppNavigator from './src/navigation';
import { colors } from './src/theme';

function AppStatusBar() {
  const { user } = useAuth();
  // Pine headers use light icons; login and register sit on a light background.
  return <StatusBar style={user ? 'light' : 'dark'} backgroundColor={user ? colors.pine : colors.bg} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RecipesProvider>
          <AppStatusBar />
          <AppNavigator />
        </RecipesProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
