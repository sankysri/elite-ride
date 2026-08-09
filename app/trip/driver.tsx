import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Animated, StatusBar, Dimensions, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const { width, height } = Dimensions.get('window');
const MAP_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJweICxHlZeiF7STb_mdAHALF1NZdEza-tvyXfX8EazJ5KQxFCmBSAHTArVsWBs3GHloyR0UssXchx2mcLidC5jbBGkfNOhtu9nZUP5pQK4sE838bvjbYQDhY_K2xaGFivqZrKH9gvnyHto9T8g36f1DeiKEfXrkqvGUNL7JMln3cXUBIGOSKuhPV0rT0fxd5ytBGt8jevR4qyTgrLJhf6fmcpLUj7lFBhiJfnGhOycHaW8HAHbi0';

const DRIVER = {
  name: 'Arjun Kumar',
  rating: 4.9,
  trips: 1842,
  plate: 'DL 5S 2024',
  car: 'Toyota Camry • Silver',
  eta: '4 min',
  avatar: '👨‍✈️',
};

export default function DriverAssignedScreen() {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(400)).current;
  const carAnim = useRef(new Animated.Value(-60)).current;
  const [expanded, setExpanded] = useState(false);
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  useEffect(() => {
    // Card slides up
    Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }).start();
    // Car moves on map
    Animated.loop(
      Animated.sequence([
        Animated.timing(carAnim, { toValue: width * 0.4, duration: 4000, useNativeDriver: true }),
        Animated.timing(carAnim, { toValue: -60, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* Map */}
      <View style={StyleSheet.absoluteFill}>
        <Animated.Image source={{ uri: MAP_URL }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <View style={styles.mapTint} />
      </View>

      {/* Moving car on map */}
      <Animated.View style={[styles.movingCar, { transform: [{ translateX: carAnim }] }]}>
        <View style={styles.movingCarWrap}>
          <Text style={{ fontSize: 28, transform: [{ rotate: '45deg' }] }}>🚗</Text>
        </View>
      </Animated.View>

      {/* Pickup pin */}
      <View style={styles.pickupPin}>
        <View style={styles.pickupPinDot} />
        <View style={styles.pickupPinPole} />
      </View>

      {/* ETA badge */}
      <View style={styles.etaBadge}>
        <Text style={styles.etaText}>{DRIVER.eta}</Text>
        <Text style={styles.etaLabel}>away</Text>
      </View>

      {/* Driver card */}
      <Animated.View style={[styles.driverCard, { transform: [{ translateY: slideAnim }], paddingBottom: Math.max(insets.bottom + 20, 40) }]}>
        {/* Handle */}
        <View style={styles.handle} />

        {/* ETA header */}
        <View style={styles.etaHeader}>
          <View>
            <Text style={styles.etaHeaderLabel}>Driver arriving in</Text>
            <Text style={styles.etaHeaderValue}>{DRIVER.eta}</Text>
          </View>
          <View style={styles.etaStatusBadge}>
            <View style={styles.etaStatusDot} />
            <Text style={styles.etaStatusText}>En Route</Text>
          </View>
        </View>

        {/* Driver info */}
        <View style={styles.driverRow}>
          <View style={styles.driverAvatar}>
            <Text style={{ fontSize: 36 }}>{DRIVER.avatar}</Text>
          </View>
          <View style={styles.driverInfo}>
            <Text style={styles.driverName}>{DRIVER.name}</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingStar}>⭐</Text>
              <Text style={styles.ratingVal}>{DRIVER.rating}</Text>
              <Text style={styles.ratingTrips}>• {DRIVER.trips} trips</Text>
            </View>
            <Text style={styles.driverCar}>{DRIVER.car}</Text>
          </View>
          <View style={styles.plateBadge}>
            <Text style={styles.plateText}>{DRIVER.plate}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
            <Text style={styles.actionIcon}>📞</Text>
            <Text style={styles.actionLabel}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionLabel}>Message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
            <Text style={styles.actionIcon}>🔒</Text>
            <Text style={styles.actionLabel}>Share Trip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
            <Text style={styles.actionIcon}>⚠️</Text>
            <Text style={styles.actionLabel}>SOS</Text>
          </TouchableOpacity>
        </View>

        {/* Track ride */}
        <TouchableOpacity
          style={styles.trackBtn}
          onPress={() => router.replace('/trip/tracking')}
          activeOpacity={0.85}
        >
          <Text style={styles.trackBtnText}>Track Live Ride</Text>
          <Text style={styles.trackBtnIcon}>→</Text>
        </TouchableOpacity>

        {/* Cancel */}
        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.replace('/(tabs)')} activeOpacity={0.7}>
          <Text style={styles.cancelText}>Cancel Ride</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapTint: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(252,248,250,0.2)' },
  movingCar: {
    position: 'absolute',
    top: height * 0.38,
    left: -60,
    zIndex: 10,
  },
  movingCarWrap: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: Colors.surface + 'CC',
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  pickupPin: {
    position: 'absolute',
    top: height * 0.3,
    left: width * 0.46,
    alignItems: 'center',
    zIndex: 10,
  },
  pickupPinDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: Colors.accent, borderWidth: 3, borderColor: Colors.surface },
  pickupPinPole: { width: 2, height: 20, backgroundColor: Colors.accent, opacity: 0.5 },
  etaBadge: {
    position: 'absolute',
    top: height * 0.22,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    zIndex: 10,
    ...Shadow.md,
  },
  etaText: { fontFamily: 'Inter_500Medium', fontSize: 22, fontWeight: FontWeight.bold, color: Colors.onPrimary },
  etaLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onPrimary + 'CC' },
  driverCard: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingBottom: 40,
    ...Shadow.topBar,
  },
  handle: { width: 48, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceDim, alignSelf: 'center', marginTop: Spacing.md, marginBottom: Spacing.md },
  etaHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg,
    borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '40',
    marginBottom: Spacing.lg,
  },
  etaHeaderLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  etaHeaderValue: { fontFamily: 'Inter_500Medium', fontSize: 26, fontWeight: FontWeight.bold, color: Colors.onSurface },
  etaStatusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    backgroundColor: Colors.successContainer,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  etaStatusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success },
  etaStatusText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, fontWeight: FontWeight.semiBold, color: Colors.success },
  driverRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg,
  },
  driverAvatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.outlineVariant,
  },
  driverInfo: { flex: 1 },
  driverName: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  ratingStar: { fontSize: 13 },
  ratingVal: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  ratingTrips: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  driverCar: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  plateBadge: {
    backgroundColor: Colors.primaryFixed,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  plateText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface, letterSpacing: 1 },
  divider: { height: 1, backgroundColor: Colors.outlineVariant + '50', marginHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  actions: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  actionBtn: { alignItems: 'center', gap: Spacing.xs },
  actionIcon: { fontSize: 26 },
  actionLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  trackBtn: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  trackBtnText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.semiBold, color: Colors.onPrimary },
  trackBtnIcon: { fontSize: 18, color: Colors.onPrimary },
  cancelBtn: { alignItems: 'center', paddingVertical: Spacing.md },
  cancelText: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant, textDecorationLine: 'underline' },
});
