import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import InteractiveMap from '../../components/InteractiveMap';
import { reverseGeocodeCoords } from '../../utils/geocoding';

const INITIAL_COORDS = {
  latitude: 28.5700,
  longitude: 77.3800,
};

export default function PinDropScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const isPickupMode = params.mode === 'pickup';
  const insets = useSafeAreaInsets();

  const [coords, setCoords] = useState(INITIAL_COORDS);
  const [address, setAddress] = useState('Tower 3, Nirala Estate, Greater Noida');
  const [isLocating, setIsLocating] = useState(false);

  const loadCurrentLocation = async () => {
    try {
      setIsLocating(true);
      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        permission = await Location.requestForegroundPermissionsAsync();
      }

      if (permission.status === Location.PermissionStatus.GRANTED) {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const newCoords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setCoords(newCoords);
        const name = await reverseGeocodeCoords(newCoords.latitude, newCoords.longitude);
        setAddress(name);
      }
    } catch (e) {
      console.log('Location error:', e);
    } finally {
      setIsLocating(false);
    }
  };

  useEffect(() => {
    loadCurrentLocation();
  }, []);

  const handlePickupLocationChange = async (newCoords: { latitude: number; longitude: number }) => {
    setCoords(newCoords);
    const name = await reverseGeocodeCoords(newCoords.latitude, newCoords.longitude);
    setAddress(name);
  };

  const handleConfirm = () => {
    if (isPickupMode) {
      router.push({
        pathname: '/booking/search',
        params: { pickupLocation: address },
      });
    } else {
      router.push({
        pathname: '/booking/ride-select',
        params: { destination: address, destinationSub: 'Pinned Location' },
      });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* Interactive Google Map Layer */}
      <InteractiveMap
        latitude={coords.latitude}
        longitude={coords.longitude}
        onPickupLocationChange={handlePickupLocationChange}
      />

      {/* Floating Center Callout Badge */}
      <View style={styles.centerPinWrap} pointerEvents="none">
        <View style={styles.pinCallout}>
          <Text style={styles.pinCalloutText} numberOfLines={1}>
            {isPickupMode ? 'Set Pickup Location' : 'Set Destination Here'}
          </Text>
        </View>
      </View>

      {/* Top Navigation Header */}
      <SafeAreaView style={styles.header} edges={['top']}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleCard}>
          <Text style={styles.headerTitle}>
            {isPickupMode ? 'Set Pickup Location' : 'Drop Pin on Map'}
          </Text>
        </View>
      </SafeAreaView>

      {/* Floating Target Locate FAB */}
      <TouchableOpacity
        style={[styles.locateTargetFab, { bottom: Math.max(insets.bottom + 180, 200) }]}
        onPress={loadCurrentLocation}
        activeOpacity={0.85}
      >
        <Text style={{ fontSize: 20 }}>{isLocating ? '⏳' : '🎯'}</Text>
      </TouchableOpacity>

      {/* Bottom Confirm Location Sheet */}
      <View style={[styles.bottomCard, { paddingBottom: Math.max(insets.bottom + 20, 40) }]}>
        <View style={styles.cardIndicator} />
        <Text style={styles.locationTitle}>{address}</Text>
        <Text style={styles.locationSub}>
          {isPickupMode ? 'Selected pickup location via map pin' : 'Selected via map pin'}
        </Text>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} activeOpacity={0.85}>
          <Text style={styles.confirmText}>
            {isPickupMode ? 'Confirm Pickup Location' : 'Confirm Destination'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centerPinWrap: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -100,
    marginTop: -68,
    width: 200,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  pinCallout: {
    backgroundColor: '#0f172a',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 7,
    alignSelf: 'center',
    ...Shadow.md,
  },
  pinCalloutText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#ffffff',
    fontWeight: FontWeight.semiBold,
    textAlign: 'center',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    ...Shadow.md,
  },
  backIcon: { fontSize: 20, color: Colors.onSurface, lineHeight: 22 },
  headerTitleCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    ...Shadow.sm,
  },
  headerTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurface,
  },
  bottomCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.lg,
    paddingBottom: 36,
    ...Shadow.lg,
  },
  cardIndicator: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.outlineVariant,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  locationTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  locationSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
    marginBottom: Spacing.lg,
  },
  locateTargetFab: {
    position: 'absolute',
    right: Spacing.lg,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 25,
    ...Shadow.md,
  },
  confirmBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 14,
    alignItems: 'center',
    ...Shadow.sm,
  },
  confirmText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onPrimary,
  },
});

