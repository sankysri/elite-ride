import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Animated, StatusBar, Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const { width, height } = Dimensions.get('window');
const MAP_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJweICxHlZeiF7STb_mdAHALF1NZdEza-tvyXfX8EazJ5KQxFCmBSAHTArVsWBs3GHloyR0UssXchx2mcLidC5jbBGkfNOhtu9nZUP5pQK4sE838bvjbYQDhY_K2xaGFivqZrKH9gvnyHto9T8g36f1DeiKEfXrkqvGUNL7JMln3cXUBIGOSKuhPV0rT0fxd5ytBGt8jevR4qyTgrLJhf6fmcpLUj7lFBhiJfnGhOycHaW8HAHbi0';

const WAYPOINTS = [
  { x: 0.15, y: 0.55 },
  { x: 0.3, y: 0.42 },
  { x: 0.48, y: 0.38 },
  { x: 0.65, y: 0.45 },
  { x: 0.82, y: 0.35 },
];

export default function TrackingScreen() {
  const insets = useSafeAreaInsets();
  const carX = useRef(new Animated.Value(width * WAYPOINTS[0].x)).current;
  const carY = useRef(new Animated.Value(height * WAYPOINTS[0].y)).current;
  const cardSlide = useRef(new Animated.Value(0)).current;
  const [progress, setProgress] = useState(35);
  const [eta, setEta] = useState(22);
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  useEffect(() => {
    // Animate car along route
    const animations = WAYPOINTS.slice(1).map((pt, i) =>
      Animated.parallel([
        Animated.timing(carX, { toValue: width * pt.x, duration: 3000, useNativeDriver: false }),
        Animated.timing(carY, { toValue: height * pt.y, duration: 3000, useNativeDriver: false }),
      ])
    );
    Animated.loop(Animated.sequence(animations)).start();

    // Progress ticker
    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + 1, 100));
      setEta((e) => Math.max(e - 1, 0));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* Map */}
      <View style={StyleSheet.absoluteFill}>
        <Animated.Image source={{ uri: MAP_URL }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      </View>

      {/* Route line (decorative) */}
      <View style={styles.routePath} />

      {/* Destination pin */}
      <View style={[styles.destPin, { left: width * 0.82 - 12, top: height * 0.35 - 40 }]}>
        <Text style={{ fontSize: 28 }}>🏁</Text>
      </View>

      {/* Moving car */}
      <Animated.View style={[styles.carMarker, { left: carX, top: carY }]}>
        <Text style={{ fontSize: 22 }}>🚗</Text>
      </Animated.View>

      {/* Top overlay */}
      <View style={styles.topOverlay}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Text style={{ fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <View style={styles.etaBanner}>
          <Text style={styles.etaBannerText}>🕐 Arriving in {eta} min</Text>
        </View>
        <TouchableOpacity style={styles.menuBtn} activeOpacity={0.7}>
          <Text style={{ fontSize: 20 }}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarWrap}>
        <View style={[styles.progressBarFill, { width: `${progress}%` as any }]} />
      </View>

      {/* Bottom tracking card */}
      <View style={[styles.trackCard, { paddingBottom: Math.max(insets.bottom + 20, 40) }]}>
        <View style={styles.handle} />

        {/* Status */}
        <View style={styles.statusRow}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>On the way to your destination</Text>
        </View>

        {/* Destination */}
        <View style={styles.destRow}>
          <View style={styles.destIconWrap}><Text style={{ fontSize: 20 }}>🏁</Text></View>
          <View style={styles.destInfo}>
            <Text style={styles.destTitle}>JFK International Airport</Text>
            <Text style={styles.destSub}>Terminal 4 Arrivals</Text>
          </View>
          <View style={styles.distBadge}>
            <Text style={styles.distText}>{Math.round((100 - progress) * 0.12)} km</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Driver mini */}
        <View style={styles.driverMini}>
          <View style={styles.driverMiniAvatar}><Text style={{ fontSize: 24 }}>👨‍✈️</Text></View>
          <View style={styles.driverMiniInfo}>
            <Text style={styles.driverMiniName}>Arjun Kumar</Text>
            <Text style={styles.driverMiniPlate}>DL 5S 2024 • Toyota Camry</Text>
          </View>
          <View style={styles.driverActions}>
            <TouchableOpacity style={styles.driverActionBtn} activeOpacity={0.7}>
              <Text style={{ fontSize: 18 }}>📞</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.driverActionBtn} activeOpacity={0.7}>
              <Text style={{ fontSize: 18 }}>💬</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SOS */}
        <TouchableOpacity style={styles.sosBtn} activeOpacity={0.8}>
          <Text style={styles.sosBtnText}>🚨 Emergency SOS</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  routePath: {
    position: 'absolute',
    top: height * 0.38,
    left: width * 0.1,
    right: width * 0.1,
    height: 3,
    backgroundColor: Colors.accent,
    opacity: 0.6,
    borderRadius: 2,
    zIndex: 5,
  },
  destPin: { position: 'absolute', zIndex: 10 },
  carMarker: {
    position: 'absolute', zIndex: 10,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surface + 'EE',
    alignItems: 'center', justifyContent: 'center',
    marginLeft: -22, marginTop: -22,
    ...Shadow.md,
  },
  topOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingTop: 56, paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  etaBanner: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    ...Shadow.sm,
  },
  etaBannerText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  menuBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  progressBarWrap: {
    position: 'absolute', top: 110, left: Spacing.lg, right: Spacing.lg, zIndex: 20,
    height: 3, borderRadius: 2,
    backgroundColor: Colors.outlineVariant,
  },
  progressBarFill: {
    height: '100%', borderRadius: 2,
    backgroundColor: Colors.accent,
  },
  trackCard: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingBottom: 40,
    ...Shadow.topBar,
  },
  handle: { width: 48, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceDim, alignSelf: 'center', marginTop: Spacing.md, marginBottom: Spacing.md },
  statusRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.md,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e' },
  statusText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  destRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg,
  },
  destIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
  },
  destInfo: { flex: 1 },
  destTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  destSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  distBadge: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
  },
  distText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  divider: { height: 1, backgroundColor: Colors.outlineVariant + '50', marginHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  driverMini: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg,
  },
  driverMiniAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.outlineVariant,
  },
  driverMiniInfo: { flex: 1 },
  driverMiniName: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  driverMiniPlate: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  driverActions: { flexDirection: 'row', gap: Spacing.sm },
  driverActionBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  sosBtn: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.errorContainer,
    borderRadius: BorderRadius.full,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.error + '40',
  },
  sosBtnText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onErrorContainer },
});
