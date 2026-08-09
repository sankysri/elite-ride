import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import InteractiveMap from '../../components/InteractiveMap';

import { reverseGeocodeCoords } from '../../utils/geocoding';

const { height } = Dimensions.get('window');

const DEFAULT_COORDS = {
  latitude: 28.5700,
  longitude: 77.3800,
};

const RECENT_DESTINATIONS = [
  {
    id: '1',
    title: 'Noida Sector 52 Metro Station',
    sub: 'Noida Sector 52, Noida, Uttar Pradesh',
    distance: '4.2 km',
  },
  {
    id: '2',
    title: 'New Delhi Railway Station',
    sub: 'Ajmeri Gate Side, New Delhi',
    distance: '24.5 km',
  },
  {
    id: '3',
    title: 'Indira Gandhi International Airport',
    sub: 'Terminal-1, Indira Gandhi Int. Airport',
    distance: '32 km',
  },
];

const NEARBY_CARS = [
  { id: 'c1', latitude: 28.5720, longitude: 77.3820, heading: 45 },
  { id: 'c2', latitude: 28.5680, longitude: 77.3780, heading: 120 },
  { id: 'c3', latitude: 28.5750, longitude: 77.3850, heading: 210 },
  { id: 'c4', latitude: 28.5660, longitude: 77.3810, heading: 330 },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const topInset = insets?.top ?? 20;
  const bottomInset = (insets?.bottom ?? 0) > 0 ? insets.bottom + 4 : 16;
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });
  const [coords, setCoords] = useState(DEFAULT_COORDS);
  const [locationAllowed, setLocationAllowed] = useState(false);
  const [pickupCoords, setPickupCoords] = useState<null | { latitude: number; longitude: number }>(null);
  const [pickupText, setPickupText] = useState('Tower 3, Nirala Estate, Greater Noida');

  const loadLocation = async () => {
    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        permission = await Location.requestForegroundPermissionsAsync();
      }

      if (permission.status === Location.PermissionStatus.GRANTED) {
        setLocationAllowed(true);
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const newCoords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setCoords(newCoords);
        setPickupCoords(newCoords);
        const name = await reverseGeocodeCoords(newCoords.latitude, newCoords.longitude);
        setPickupText(name);
      }
    } catch (e) {
      console.log('Location error:', e);
    }
  };

  const handlePickupChange = async (newCoords: { latitude: number; longitude: number }) => {
    setPickupCoords(newCoords);
    setPickupText('Finding location address...');
    const name = await reverseGeocodeCoords(newCoords.latitude, newCoords.longitude);
    setPickupText(name);
  };

  useEffect(() => {
    loadLocation();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* ── MAP LAYER (CartoDB / OpenStreetMap Light Tiles Engine) ── */}
      <View style={styles.mapLayer}>
        <InteractiveMap
          latitude={coords.latitude}
          longitude={coords.longitude}
          locationAllowed={locationAllowed}
          cars={NEARBY_CARS}
          onPickupLocationChange={handlePickupChange}
        />
      </View>

      {/* ── FLOATING TOP HEADER ── */}
      <View style={[styles.topHeader, { top: topInset + 8 }]}>
        {/* Menu Hamburger */}
        <TouchableOpacity
          style={styles.floatingMenuBtn}
          onPress={() => router.push('/(tabs)/account')}
          activeOpacity={0.85}
        >
          <Text style={styles.hamburgerIcon}>☰</Text>
        </TouchableOpacity>

        {/* Location Pill */}
        <TouchableOpacity
          style={styles.floatingLocPill}
          onPress={() => router.push({ pathname: '/booking/search', params: { pickupLocation: pickupText } })}
          activeOpacity={0.85}
        >
          <View style={styles.locDotGreen} />
          <Text style={styles.locPillText} numberOfLines={1}>
            {pickupText}
          </Text>
        </TouchableOpacity>

        {/* Heart / Favorite Button */}
        <TouchableOpacity style={styles.floatingFavBtn} activeOpacity={0.85}>
          <Text style={styles.favIcon}>♡</Text>
        </TouchableOpacity>
      </View>

      {/* ── FLOATING LOCATE TARGET FAB (Positioned ON THE MAP well above search card) ── */}
      <TouchableOpacity
        style={[styles.locateTargetFab, { bottom: bottomInset + 360 }]}
        onPress={loadLocation}
        activeOpacity={0.85}
      >
        <Text style={{ fontSize: 20 }}>🎯</Text>
      </TouchableOpacity>

      {/* ── FLOATING SEARCH & DESTINATIONS CARD (Positioned ABOVE tab bar with margin) ── */}
      <View style={[styles.bottomCardWrap, { bottom: bottomInset + 88 }]}>
        <View style={styles.searchCard}>
          {/* Glowing Green Outlined Search Input */}
          <TouchableOpacity
            style={styles.searchGreenBox}
            onPress={() => router.push({ pathname: '/booking/search', params: { pickupLocation: pickupText } })}
            activeOpacity={0.9}
          >
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPlaceholder}>Where to?</Text>
          </TouchableOpacity>

          {/* Recent Destinations List */}
          <View style={styles.recentList}>
            {RECENT_DESTINATIONS.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.recentRow,
                  index < RECENT_DESTINATIONS.length - 1 && styles.recentRowBorder,
                ]}
                onPress={() =>
                  router.push({
                    pathname: '/booking/ride-select',
                    params: { destination: item.title, destinationSub: item.sub, distance: item.distance },
                  })
                }
                activeOpacity={0.7}
              >
                <View style={styles.recentPinBadge}>
                  <Text style={{ fontSize: 14 }}>📍</Text>
                </View>
                <View style={styles.recentTextWrap}>
                  <Text style={styles.recentTitle} numberOfLines={1}>
                    {item.title} {item.sub.split(',')[0]}
                  </Text>
                </View>
                <Text style={styles.recentChevron}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  mapLayer: { ...StyleSheet.absoluteFill, zIndex: 0 },

  // Floating Top Header
  topHeader: {
    position: 'absolute', left: 16, right: 16, zIndex: 30,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  floatingMenuBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 6,
  },
  hamburgerIcon: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  floatingLocPill: {
    flex: 1, height: 44, borderRadius: 22,
    backgroundColor: '#ffffff', flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, gap: 8,
    shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 6,
  },
  locDotGreen: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#16a34a' },
  locPillText: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: 13, fontWeight: '600', color: '#1e293b' },
  floatingFavBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 6,
  },
  favIcon: { fontSize: 20, color: '#0f172a', fontWeight: '500' },

  // Floating Target FAB (Sits on the map well above the search card)
  locateTargetFab: {
    position: 'absolute', right: 16, zIndex: 30,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 8, elevation: 6,
  },

  // Bottom Card Wrapper
  bottomCardWrap: {
    position: 'absolute', left: 16, right: 16, zIndex: 20,
  },

  // Search Destination Card with Glowing Green Border
  searchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 14,
    shadowColor: '#000000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 8,
  },
  searchGreenBox: {
    height: 52, borderRadius: 26,
    borderWidth: 2.5, borderColor: '#22c55e',
    backgroundColor: '#ffffff',
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, gap: 12,
    marginBottom: 10,
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 10,
    elevation: 8,
  },
  searchIcon: { fontSize: 18, color: '#0f172a' },
  searchPlaceholder: { fontFamily: 'Inter_500Medium', fontSize: 17, fontWeight: '700', color: '#0f172a' },

  // Recent Destinations List
  recentList: { backgroundColor: '#ffffff', borderRadius: 16 },
  recentRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 4, gap: 12,
  },
  recentRowBorder: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  recentPinBadge: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#e2e8f0',
  },
  recentTextWrap: { flex: 1 },
  recentTitle: { fontFamily: 'Inter_500Medium', fontSize: 14, fontWeight: '600', color: '#1e293b' },
  recentChevron: { fontSize: 18, color: '#94a3b8', fontWeight: '400' },
});
