import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: 1,
    headline: 'Rides that\nmatch your pace',
    sub: 'Book a premium ride in seconds. Real-time tracking, zero hassle.',
    bgColor: Colors.primaryContainer,
    iconBg: '#1e2d47',
    icon: '🚗',
    accentColor: Colors.primaryFixed,
  },
  {
    id: 2,
    headline: 'Know before\nyou go',
    sub: 'See your fare upfront, track your driver live, and share your trip.',
    bgColor: '#1a2e22',
    iconBg: '#2a4a35',
    icon: '📍',
    accentColor: '#dcfce7',
  },
  {
    id: 3,
    headline: 'Earn rewards\nwith every ride',
    sub: 'Collect points, unlock coupons, and refer friends for free rides.',
    bgColor: '#2d1b00',
    iconBg: '#4a2e00',
    icon: '⭐',
    accentColor: Colors.tertiaryFixed,
  },
];

export default function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const dotScales = useRef(SLIDES.map(() => new Animated.Value(1))).current;
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  const goToSlide = (index: number) => {
    Animated.spring(translateX, {
      toValue: -index * width,
      tension: 80,
      friction: 12,
      useNativeDriver: true,
    }).start();

    // Animate dots
    dotScales.forEach((scale, i) => {
      Animated.spring(scale, {
        toValue: i === index ? 1.4 : 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    });

    setCurrentSlide(index);
  };

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      goToSlide(currentSlide + 1);
    } else {
      router.push('/(auth)/permissions');
    }
  };

  const handleSkip = () => {
    router.push('/(auth)/login');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Slides */}
      <Animated.View
        style={[
          styles.slidesWrapper,
          { transform: [{ translateX }] },
        ]}
      >
        {SLIDES.map((slide, index) => (
          <View key={slide.id} style={[styles.slide, { width }]}>
            {/* Background */}
            <View style={[styles.slideBackground, { backgroundColor: slide.bgColor }]}>
              {/* Decorative circles */}
              <View style={[styles.decorCircle1, { backgroundColor: slide.iconBg, opacity: 0.5 }]} />
              <View style={[styles.decorCircle2, { backgroundColor: slide.iconBg, opacity: 0.3 }]} />

              {/* Main illustration */}
              <View style={[styles.illustrationContainer, { backgroundColor: slide.iconBg }]}>
                <Text style={styles.illustrationIcon}>{slide.icon}</Text>
              </View>

              {/* Accent glow */}
              <View style={[styles.accentGlow, { backgroundColor: slide.accentColor }]} />
            </View>
          </View>
        ))}
      </Animated.View>

      {/* Bottom card */}
      <View style={styles.bottomCard}>
        {/* Slide content */}
        <View style={styles.contentArea}>
          <Text style={styles.headline}>{SLIDES[currentSlide].headline}</Text>
          <Text style={styles.subtext}>{SLIDES[currentSlide].sub}</Text>
        </View>

        {/* Dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                i === currentSlide && styles.dotActive,
                { transform: [{ scale: dotScales[i] }] },
              ]}
            />
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[Colors.primary, '#2a2a2a']}
              style={styles.nextGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.nextText}>
                {currentSlide === SLIDES.length - 1 ? 'Get Started' : 'Continue'}
              </Text>
              <Text style={styles.nextArrow}>→</Text>
            </LinearGradient>
          </TouchableOpacity>

          {currentSlide < SLIDES.length - 1 && (
            <TouchableOpacity onPress={handleSkip} style={styles.skipButton} activeOpacity={0.7}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primaryContainer,
    overflow: 'hidden',
  },
  slidesWrapper: {
    flexDirection: 'row',
    height: height * 0.58,
  },
  slide: {
    height: height * 0.58,
  },
  slideBackground: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -60,
    right: -60,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    bottom: -40,
    left: -40,
  },
  illustrationContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  illustrationIcon: {
    fontSize: 72,
  },
  accentGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.05,
    bottom: -80,
    alignSelf: 'center',
  },
  bottomCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 32,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
  },
  contentArea: {
    flex: 1,
    paddingBottom: Spacing.lg,
  },
  headline: {
    fontFamily: 'Inter_500Medium',
    fontSize: 30,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    lineHeight: 38,
    letterSpacing: -0.5,
    marginBottom: Spacing.sm,
  },
  subtext: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyLg,
    color: Colors.onSurfaceVariant,
    lineHeight: 26,
    marginTop: Spacing.sm,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.outlineVariant,
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  actions: {
    gap: Spacing.sm,
  },
  nextButton: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  nextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 10,
  },
  nextText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onPrimary,
  },
  nextArrow: {
    fontSize: 18,
    color: Colors.onPrimary,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
  },
});
