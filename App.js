import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import MainTabNavigator from './src/navigation/MainTabNavigator';
import { AnimalProvider } from './src/services/AnimalContext';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AnimalProvider>
          <NavigationContainer>
            <StatusBar style="light" />
            <MainTabNavigator />
          </NavigationContainer>
        </AnimalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
