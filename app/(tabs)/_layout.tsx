import React from 'react';
import { Tabs } from 'expo-router';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
function CustomFloatingTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const bottomMargin = (insets?.bottom ?? 0) > 0 ? insets.bottom + 4 : 16;

  const tabsConfig = [
    { name: 'index', label: 'Home', emoji: '🏠' },
    { name: 'activity', label: 'Activity', emoji: '🕒' },
    { name: 'wallet', label: 'Wallet', emoji: '👛' },
    { name: 'account', label: 'Account', emoji: '👤' },
  ];

  return (
    <View style={[styles.floatingBar, { bottom: bottomMargin }]}>
      {state.routes.map((route: any, index: number) => {
        const isFocused = state.index === index;
        const config = tabsConfig.find((t) => t.name === route.name) || { label: route.name, emoji: '📱' };

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.tabItem}
          >
            <View style={[styles.activePill, isFocused && styles.activePillFocused]}>
              <Text style={{ fontSize: 18 }}>{config.emoji}</Text>
            </View>
            <Text
              numberOfLines={1}
              style={[styles.tabText, isFocused && styles.tabTextFocused]}
            >
              {config.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomFloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="activity" />
      <Tabs.Screen name="wallet" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  floatingBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 16,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePillFocused: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 16,
  },
  tabText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10.5,
    fontWeight: '500',
    color: '#64748b',
    marginTop: 2,
    textAlign: 'center',
  },
  tabTextFocused: {
    fontWeight: '700',
    color: '#0f172a',
  },
});
