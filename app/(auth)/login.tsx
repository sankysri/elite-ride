import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ScrollView,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

type AuthMode = 'phone' | 'email';

export default function LoginScreen() {
  const [mode, setMode] = useState<AuthMode>('phone');
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const underline = useRef(new Animated.Value(0)).current;
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  const handleFocus = () => {
    setFocused(true);
    Animated.spring(underline, { toValue: 1, tension: 80, friction: 8, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.spring(underline, { toValue: 0, tension: 80, friction: 8, useNativeDriver: false }).start();
  };

  const handleContinue = () => {
    if (value.length >= 6) {
      router.push({ pathname: '/(auth)/otp', params: { contact: value, mode } });
    }
  };

  const borderColor = underline.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.outlineVariant, Colors.primary],
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top','bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          {/* Header art */}
          <View style={styles.headerArt}>
            <View style={styles.carIllustration}>
              <Text style={styles.carEmoji}>🚗</Text>
              <View style={styles.carGlow} />
            </View>
          </View>

          {/* Title */}
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to book your premium ride.</Text>
          </View>

          {/* Mode toggle */}
          <View style={styles.modeToggle}>
            <TouchableOpacity
              style={[styles.modeBtn, mode === 'phone' && styles.modeBtnActive]}
              onPress={() => setMode('phone')}
              activeOpacity={0.8}
            >
              <Text style={[styles.modeBtnText, mode === 'phone' && styles.modeBtnTextActive]}>
                📱 Phone
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, mode === 'email' && styles.modeBtnActive]}
              onPress={() => setMode('email')}
              activeOpacity={0.8}
            >
              <Text style={[styles.modeBtnText, mode === 'email' && styles.modeBtnTextActive]}>
                ✉️ Email
              </Text>
            </TouchableOpacity>
          </View>

          {/* Input */}
          <View style={styles.inputBlock}>
            <Text style={styles.label}>
              {mode === 'phone' ? 'Mobile Number' : 'Email Address'}
            </Text>
            <Animated.View style={[styles.inputWrap, { borderColor }]}>
              {mode === 'phone' && (
                <View style={styles.countryCode}>
                  <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
                </View>
              )}
              <TextInput
                style={styles.input}
                placeholder={mode === 'phone' ? '98765 43210' : 'you@example.com'}
                placeholderTextColor={Colors.outlineVariant}
                value={value}
                onChangeText={setValue}
                keyboardType={mode === 'phone' ? 'phone-pad' : 'email-address'}
                autoCapitalize="none"
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </Animated.View>
          </View>

          {/* Continue */}
          <TouchableOpacity
            style={[styles.continueBtn, value.length < 6 && styles.continueBtnDisabled]}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>Send OTP</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social options */}
          <View style={styles.socialRow}>
            {['G', '🍎', 'f'].map((icon, i) => (
              <TouchableOpacity key={i} style={styles.socialBtn} activeOpacity={0.8}>
                <Text style={styles.socialIcon}>{icon}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sign up */}
          <View style={styles.signupRow}>
            <Text style={styles.signupHint}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')} activeOpacity={0.7}>
              <Text style={styles.signupLink}> Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.lg, paddingBottom: 40, minHeight: '100%' },
  backButton: {
    width: 40, height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  backIcon: { fontSize: 18, color: Colors.onSurface },
  headerArt: { alignItems: 'center', marginBottom: Spacing.xl },
  carIllustration: {
    width: 120, height: 80,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  carEmoji: { fontSize: 56 },
  carGlow: {
    position: 'absolute',
    width: 100, height: 20,
    borderRadius: 50,
    backgroundColor: Colors.primaryFixed,
    bottom: 0,
    opacity: 0.5,
  },
  titleBlock: { marginBottom: Spacing.xl },
  title: {
    fontFamily: 'Inter_500Medium',
    fontSize: 28,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    marginTop: 6,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: 4,
    marginBottom: Spacing.lg,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: Colors.surfaceContainerLowest, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  modeBtnText: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  modeBtnTextActive: { fontFamily: 'Inter_500Medium', fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  inputBlock: { marginBottom: Spacing.xl },
  label: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurfaceVariant,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceContainerLowest,
    overflow: 'hidden',
  },
  countryCode: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderRightWidth: 1,
    borderRightColor: Colors.outlineVariant,
  },
  countryCodeText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, color: Colors.onSurface },
  input: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyLg,
    color: Colors.onSurface,
  },
  continueBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  continueBtnDisabled: { opacity: 0.4 },
  continueBtnText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onPrimary,
  },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg, gap: Spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.outlineVariant },
  dividerText: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  socialRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl },
  socialBtn: {
    flex: 1,
    height: 52,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIcon: { fontSize: 22 },
  signupRow: { flexDirection: 'row', justifyContent: 'center' },
  signupHint: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  signupLink: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.primary },
});
