import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Animated, Easing, StatusBar, Dimensions, Modal, Pressable
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';

const { width } = Dimensions.get('window');
const MAP_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJweICxHlZeiF7STb_mdAHALF1NZdEza-tvyXfX8EazJ5KQxFCmBSAHTArVsWBs3GHloyR0UssXchx2mcLidC5jbBGkfNOhtu9nZUP5pQK4sE838bvjbYQDhY_K2xaGFivqZrKH9gvnyHto9T8g36f1DeiKEfXrkqvGUNL7JMln3cXUBIGOSKuhPV0rT0fxd5ytBGt8jevR4qyTgrLJhf6fmcpLUj7lFBhiJfnGhOycHaW8HAHbi0';

const SEARCH_STAGES = [
  { title: 'Connecting to Network...', subtitle: 'Securing encrypted booking server', progress: 0.25 },
  { title: 'Contacting Nearby Drivers...', subtitle: 'Broadcasting request to 12 top-rated drivers', progress: 0.60 },
  { title: 'Securing Premium Dispatch...', subtitle: 'Driver accepting your trip parameters', progress: 0.88 },
  { title: 'Driver Matched!', subtitle: 'Rajesh Kumar is on his way', progress: 1.0 },
];

export default function SearchingScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    rideId?: string;
    rideName?: string;
    price?: string;
    eta?: string;
    pickup?: string;
    destination?: string;
    payment?: string;
  }>();

  const rideName = params.rideName || 'Prime Sedan';
  const price = params.price || '₹149';
  const pickupLocation = params.pickup || 'Tower 3, Nirala Estate';
  const dropLocation = params.destination || 'Gaur City Mall';
  const paymentMethod = params.payment || 'Card •••• 4242';

  const [stageIdx, setStageIdx] = useState(0);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Animations
  const pulse1 = useRef(new Animated.Value(1)).current;
  const pulse2 = useRef(new Animated.Value(1)).current;
  const pulse3 = useRef(new Animated.Value(1)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const progressBar = useRef(new Animated.Value(0.25)).current;
  const cardSlide = useRef(new Animated.Value(300)).current;

  // Floating nearby driver dots rotation
  const carOrbit = useRef(new Animated.Value(0)).current;

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const triggerHaptic = (type: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Medium) => {
    try {
      Haptics.impactAsync(type);
    } catch (e) {
      // Ignore fallback
    }
  };

  useEffect(() => {
    // Concentric sonar pulse loops
    const animatePulse = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 3.6,
            duration: 2400,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim, { toValue: 1, duration: 0, useNativeDriver: true }),
        ])
      ).start();

    animatePulse(pulse1, 0);
    animatePulse(pulse2, 800);
    animatePulse(pulse3, 1600);

    // Continuous scanner rotation
    Animated.loop(
      Animated.timing(rotation, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true })
    ).start();

    // Car orbit rotation
    Animated.loop(
      Animated.timing(carOrbit, { toValue: 1, duration: 12000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    // Search stage timelines
    const t1 = setTimeout(() => {
      setStageIdx(1);
      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
      Animated.timing(progressBar, { toValue: 0.60, duration: 600, useNativeDriver: false }).start();
    }, 2200);

    const t2 = setTimeout(() => {
      setStageIdx(2);
      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
      Animated.timing(progressBar, { toValue: 0.88, duration: 600, useNativeDriver: false }).start();
    }, 4500);

    const t3 = setTimeout(() => {
      setStageIdx(3);
      triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
      Animated.timing(progressBar, { toValue: 1.0, duration: 400, useNativeDriver: false }).start();
      
      // Driver card slide up
      Animated.spring(cardSlide, {
        toValue: 0,
        tension: 65,
        friction: 11,
        useNativeDriver: true,
      }).start();

      // Navigate to trip screen after preview
      setTimeout(() => {
        router.replace('/trip/driver');
      }, 2400);
    }, 6800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const orbitSpin = carOrbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const progressWidth = progressBar.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* Map Background with subtle vignette overlay */}
      <View style={StyleSheet.absoluteFill}>
        <Animated.Image
          source={{ uri: MAP_URL }}
          style={[StyleSheet.absoluteFill, { transform: [{ scale: 1.15 }] }]}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(252,248,250,0.4)', 'rgba(252,248,250,0.1)', 'rgba(252,248,250,0.6)']}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Floating Glassmorphic Top Navigation Header */}
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.topCard}>
          <View style={styles.topCardRow}>
            <View style={styles.rideBadge}>
              <Text style={styles.rideEmoji}>🏎️</Text>
              <Text style={styles.rideBadgeName}>{rideName}</Text>
            </View>
            <Text style={styles.priceText}>{price}</Text>
          </View>

          <View style={styles.dividerLine} />

          <View style={styles.routeRow}>
            <View style={styles.routeDot} />
            <Text style={styles.routeText} numberOfLines={1}>
              {pickupLocation}
            </Text>
            <Text style={styles.routeArrow}>→</Text>
            <View style={[styles.routeDot, { backgroundColor: Colors.accent }]} />
            <Text style={[styles.routeText, { fontWeight: FontWeight.semiBold }]} numberOfLines={1}>
              {dropLocation}
            </Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Epicenter High-Tech Radar Visual */}
      <View style={styles.radarCenter}>
        {/* Concentric Sonar Pulse Rings */}
        {[pulse1, pulse2, pulse3].map((p, i) => (
          <Animated.View
            key={i}
            style={[
              styles.pulseRing,
              {
                transform: [{ scale: p }],
                opacity: p.interpolate({ inputRange: [1, 3.6], outputRange: [0.45, 0] }),
              },
            ]}
          />
        ))}

        {/* Orbiting Nearby Driver Indicators */}
        <Animated.View
          style={[
            styles.orbitContainer,
            { transform: [{ rotate: orbitSpin }] },
          ]}
        >
          <View style={[styles.miniDriverPin, { top: 10, left: 30 }]}>
            <Text style={{ fontSize: 10 }}>🚗</Text>
          </View>
          <View style={[styles.miniDriverPin, { bottom: 20, right: 35 }]}>
            <Text style={{ fontSize: 10 }}>🚗</Text>
          </View>
          <View style={[styles.miniDriverPin, { top: 70, right: 15 }]}>
            <Text style={{ fontSize: 10 }}>🚘</Text>
          </View>
        </Animated.View>

        {/* Spinning Scanner Arc */}
        <Animated.View style={[styles.spinArcContainer, { transform: [{ rotate: spin }] }]}>
          <LinearGradient
            colors={['#000000', 'rgba(0,0,0,0.1)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.spinGradientArc}
          />
        </Animated.View>

        {/* Epicenter Location Avatar Badge */}
        <View style={styles.centerBadge}>
          <LinearGradient
            colors={['#1b1b1d', '#000000']}
            style={styles.centerBadgeGradient}
          >
            <Text style={{ fontSize: 26 }}>📍</Text>
          </LinearGradient>
          <View style={styles.badgePulseGlow} />
        </View>
      </View>

      {/* Executive Bottom Sheet Container */}
      <View style={[styles.bottomSheetContainer, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
        {/* Animated Progress Bar */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>

        {/* Stage Status Header */}
        <View style={styles.statusHeader}>
          <View style={styles.statusTitleRow}>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
            </View>
            <Text style={styles.statusTitleText}>{SEARCH_STAGES[stageIdx].title}</Text>
          </View>
          <Text style={styles.statusSubtext}>{SEARCH_STAGES[stageIdx].subtitle}</Text>
        </View>

        {/* Search Info Card Grid */}
        <View style={styles.infoCardGrid}>
          <View style={styles.infoCardItem}>
            <Text style={styles.infoCardIcon}>⏱️</Text>
            <View>
              <Text style={styles.infoCardLabel}>EST. PICKUP</Text>
              <Text style={styles.infoCardValue}>{params.eta || '3-5 mins'}</Text>
            </View>
          </View>

          <View style={styles.infoCardDivider} />

          <View style={styles.infoCardItem}>
            <Text style={styles.infoCardIcon}>💳</Text>
            <View>
              <Text style={styles.infoCardLabel}>PAYMENT</Text>
              <Text style={styles.infoCardValue}>{paymentMethod}</Text>
            </View>
          </View>

          <View style={styles.infoCardDivider} />

          <View style={styles.infoCardItem}>
            <Text style={styles.infoCardIcon}>🛡️</Text>
            <View>
              <Text style={styles.infoCardLabel}>ENCRYPTED</Text>
              <Text style={[styles.infoCardValue, { color: Colors.success }]}>Verified</Text>
            </View>
          </View>
        </View>

        {/* Cancel Button */}
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => {
            triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
            setShowCancelModal(true);
          }}
          activeOpacity={0.82}
        >
          <Text style={styles.cancelBtnIcon}>✕</Text>
          <Text style={styles.cancelBtnText}>Cancel Booking</Text>
        </TouchableOpacity>
      </View>

      {/* Driver Found Transition Card */}
      {stageIdx === 3 && (
        <Animated.View style={[styles.driverFoundCard, { transform: [{ translateY: cardSlide }] }]}>
          <View style={styles.foundHeaderRow}>
            <View style={styles.driverAvatarWrap}>
              <Text style={{ fontSize: 28 }}>👨‍✈️</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={styles.foundBadgeRow}>
                <Text style={styles.foundTitle}>Driver Matched!</Text>
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>⭐ 4.98</Text>
                </View>
              </View>
              <Text style={styles.driverName}>Rajesh Kumar</Text>
              <Text style={styles.carDetails}>Black Executive Sedan • NY-9482</Text>
            </View>
          </View>

          <View style={styles.driverEtaPill}>
            <Text style={styles.driverEtaText}>🚕 Arriving in 3 minutes</Text>
          </View>
        </Animated.View>
      )}

      {/* Cancellation Confirmation Modal */}
      <Modal
        visible={showCancelModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCancelModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowCancelModal(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconWrap}>
              <Text style={{ fontSize: 28 }}>⚠️</Text>
            </View>
            <Text style={styles.modalTitle}>Cancel Ride Request?</Text>
            <Text style={styles.modalSub}>
              Drivers are currently looking for your trip. There is no cancellation fee if you cancel now.
            </Text>

            <TouchableOpacity
              style={styles.modalKeepBtn}
              onPress={() => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                setShowCancelModal(false);
              }}
              activeOpacity={0.88}
            >
              <Text style={styles.modalKeepBtnText}>Keep Searching</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalConfirmCancelBtn}
              onPress={() => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
                setShowCancelModal(false);
                router.replace('/booking/ride-select');
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.modalConfirmCancelText}>Yes, Cancel Booking</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Top Header Card
  topSafeArea: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 20,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  topCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    ...Shadow.md,
  },
  topCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rideBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerHigh,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  rideEmoji: { fontSize: 14, marginRight: 6 },
  rideBadgeName: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurface,
  },
  priceText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.titleLg,
    color: Colors.onSurface,
  },
  dividerLine: {
    height: 1,
    backgroundColor: Colors.outlineVariant,
    opacity: 0.5,
    marginVertical: 10,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeDot: {
    width: 7, height: 7, borderRadius: 3.5,
    backgroundColor: Colors.primary,
    marginRight: 6,
  },
  routeArrow: {
    fontSize: 12,
    color: Colors.outline,
    marginHorizontal: 6,
  },
  routeText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelLg,
    color: Colors.onSurfaceVariant,
    flexShrink: 1,
  },

  // Radar Animation
  radarCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 100, height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: Colors.black,
  },
  orbitContainer: {
    position: 'absolute',
    width: 220, height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniDriverPin: {
    position: 'absolute',
    width: 24, height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadow.sm,
  },
  spinArcContainer: {
    position: 'absolute',
    width: 140, height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinGradientArc: {
    width: 140, height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderTopColor: Colors.transparent,
    borderRightColor: Colors.transparent,
  },
  centerBadge: {
    width: 72, height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
  centerBadgeGradient: {
    width: 68, height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  badgePulseGlow: {
    position: 'absolute',
    width: 80, height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    zIndex: -1,
  },

  // Executive Bottom Sheet Container
  bottomSheetContainer: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadow.lg,
  },
  progressTrack: {
    height: 4,
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  statusHeader: {
    marginBottom: Spacing.md,
  },
  statusTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveIndicator: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: 'rgba(26, 127, 75, 0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 8,
  },
  liveDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: Colors.success,
  },
  statusTitleText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.titleLg,
    color: Colors.onSurface,
  },
  statusSubtext: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
    marginLeft: 20,
  },

  // Info Card Grid
  infoCardGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
  },
  infoCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  infoCardIcon: {
    fontSize: 16,
  },
  infoCardDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.outlineVariant,
    marginHorizontal: 4,
  },
  infoCardLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    color: Colors.outline,
    letterSpacing: 0.4,
  },
  infoCardValue: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.labelLg,
    color: Colors.onSurface,
    marginTop: 1,
  },

  // Cancel Button
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceContainer,
    borderRadius: BorderRadius.full,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  cancelBtnIcon: {
    fontSize: 14,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    marginRight: 6,
  },
  cancelBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.titleMd,
    color: Colors.onSurface,
  },

  // Driver Found Card
  driverFoundCard: {
    position: 'absolute',
    bottom: 24, left: Spacing.lg, right: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadow.lg,
    zIndex: 30,
  },
  foundHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatarWrap: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  foundBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  foundTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.titleMd,
    color: Colors.success,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  ratingText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.labelMd,
    color: '#92400e',
  },
  driverName: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.titleLg,
    color: Colors.onSurface,
    marginTop: 2,
  },
  carDetails: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    marginTop: 1,
  },
  driverEtaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: 12,
    marginTop: Spacing.md,
  },
  driverEtaText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.titleMd,
    color: Colors.onPrimary,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadow.lg,
  },
  modalIconWrap: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.errorContainer,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.titleLg,
    color: Colors.onSurface,
    textAlign: 'center',
  },
  modalSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
    lineHeight: 20,
  },
  modalKeepBtn: {
    width: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalKeepBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.titleMd,
    color: Colors.onPrimary,
  },
  modalConfirmCancelBtn: {
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalConfirmCancelText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.bodyLg,
    color: Colors.error,
  },
});
