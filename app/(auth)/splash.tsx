import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  Easing,
  StatusBar,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, Fonts, FontSize, FontWeight } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(16)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dotsOpacity = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  useEffect(() => {
    // Logo entrance
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Tagline slide in
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(taglineY, {
          toValue: 0,
          tension: 80,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();

      // Loading dots
      const animateDots = () => {
        dotsOpacity.forEach((dot, i) => {
          Animated.sequence([
            Animated.delay(i * 200),
            Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(dot, { toValue: 0.3, duration: 300, useNativeDriver: true }),
          ]).start();
        });
      };
      const dotLoop = setInterval(animateDots, 1200);
      animateDots();

      // Pulse ring
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.4, duration: 900, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, easing: Easing.in(Easing.ease), useNativeDriver: true }),
        ])
      ).start();

      // Navigate after 2.8s
      const nav = setTimeout(() => {
        clearInterval(dotLoop);
        router.replace('/(auth)/onboarding');
      }, 2800);

      return () => {
        clearInterval(dotLoop);
        clearTimeout(nav);
      };
    });
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Background radial glow */}
      <View style={styles.radialGlow} />

      {/* Center logo area */}
      <Animated.View
        style={[
          styles.logoContainer,
          { opacity: logoOpacity, transform: [{ scale: logoScale }] },
        ]}
      >
        {/* Pulse ring */}
        <Animated.View
          style={[
            styles.pulseRing,
            { transform: [{ scale: pulseAnim }] },
          ]}
        />

        {/* Logo mark */}
        <View style={styles.logoMark}>
          <View style={styles.logoInner}>
            {/* Car icon SVG-style using views */}
            <Text style={styles.logoIcon}>✦</Text>
          </View>
        </View>

        {/* App name */}
        <Animated.View
          style={[
            styles.nameContainer,
            { opacity: taglineOpacity, transform: [{ translateY: taglineY }] },
          ]}
        >
          <Text style={styles.appName}>EliteRide</Text>
          <Text style={styles.tagline}>Premium rides, on demand.</Text>
        </Animated.View>
      </Animated.View>

      {/* Loading dots */}
      <View style={styles.dotsContainer}>
        {dotsOpacity.map((dot, i) => (
          <Animated.View key={i} style={[styles.dot, { opacity: dot }]} />
        ))}
      </View>

      {/* Version */}
      <Text style={styles.version}>v1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radialGlow: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: Colors.primaryFixed,
    opacity: 0.15,
    top: height * 0.2,
    alignSelf: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    opacity: 0.4,
  },
  logoMark: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  logoInner: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: {
    fontSize: 24,
    color: Colors.onPrimary,
  },
  nameContainer: {
    alignItems: 'center',
    marginTop: 28,
  },
  appName: {
    fontFamily: 'Inter_500Medium',
    fontSize: 34,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    marginTop: 6,
    letterSpacing: 0.1,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 80,
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  version: {
    position: 'absolute',
    bottom: 48,
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.outlineVariant,
    letterSpacing: 0.5,
  },
});
