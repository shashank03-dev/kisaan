import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import CameraScreen from '../screens/CameraScreen';
import YieldScreen from '../screens/YieldScreen';
import HistoryScreen from '../screens/HistoryScreen';

const Tab = createBottomTabNavigator();

const TabIcon = ({ emoji, focused }: { emoji: string; focused: boolean }) => (
  <Text style={{ fontSize: focused ? 24 : 22, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>
);

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#166534' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
          tabBarStyle: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
          tabBarActiveTintColor: '#166534',
          tabBarInactiveTintColor: '#9CA3AF',
        }}
      >
        <Tab.Screen
          name="Scan"
          component={CameraScreen}
          options={{
            title: 'Scan Crop',
            tabBarLabel: 'Scan',
            tabBarIcon: ({ focused }) => <TabIcon emoji="📷" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Yield"
          component={YieldScreen}
          options={{
            title: 'Yield Prediction',
            tabBarLabel: 'Yield',
            tabBarIcon: ({ focused }) => <TabIcon emoji="🌾" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            title: 'Scan History',
            tabBarLabel: 'History',
            tabBarIcon: ({ focused }) => <TabIcon emoji="📋" focused={focused} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
