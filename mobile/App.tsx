import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import NetInfo from '@react-native-community/netinfo';
import { initTTS } from './src/services/tts';
import { useStore } from './src/store';
import AppNavigator from './src/navigation';

export default function App() {
  const setIsOnline = useStore(s => s.setIsOnline);

  useEffect(() => {
    initTTS();

    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected === true && state.isInternetReachable !== false);
    });
    return unsubscribe;
  }, [setIsOnline]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="#166534" />
      <AppNavigator />
    </GestureHandlerRootView>
  );
}
