import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const OTP_LENGTH = 6;

export default function OTPScreen() {
  const { contact, mode } = useLocalSearchParams<{ contact: string; mode: string }>();
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const borderAnims = useRef(Array(OTP_LENGTH).fill(null).map(() => new Animated.Value(0))).current;
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  useEffect(() => {
    inputRefs.current[0]?.focus();
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) { setCanResend(true); clearInterval(interval); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const focusBorder = (index: number) => {
    Animated.spring(borderAnims[index], { toValue: 1, tension: 80, friction: 8, useNativeDriver: false }).start();
  };
  const blurBorder = (index: number) => {
    Animated.spring(borderAnims[index], { toValue: 0, tension: 80, friction: 8, useNativeDriver: false }).start();
  };

  const handleInput = (text: string, index: number) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when complete
    if (newOtp.every((d) => d !== '') && newOtp.join('').length === OTP_LENGTH) {
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 400);
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleResend = () => {
    if (!canResend) return;
    setOtp(Array(OTP_LENGTH).fill(''));
    setTimer(30);
    setCanResend(false);
    const interval = setInterval(() => {
      setTimer((t) => { if (t <= 1) { setCanResend(true); clearInterval(interval); return 0; } return t - 1; });
    }, 1000);
    inputRefs.current[0]?.focus();
  };

  const maskedContact = contact
    ? mode === 'phone'
      ? `+91 ${contact.slice(0, 2)}*** ***${contact.slice(-2)}`
      : `${contact.slice(0, 3)}***@${contact.split('@')[1] ?? 'email.com'}`
    : '';

  return (
    <SafeAreaView style={styles.safe} edges={['top','bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.container}>
          {/* Back */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconWrap}>
              <Text style={styles.headerEmoji}>
                {mode === 'phone' ? '📱' : '✉️'}
              </Text>
            </View>
            <Text style={styles.title}>Enter OTP</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to{'\n'}
              <Text style={styles.contact}>{maskedContact}</Text>
            </Text>
          </View>

          {/* OTP inputs */}
          <Animated.View
            style={[
              styles.otpRow,
              {
                transform: [{
                  translateX: shakeAnim.interpolate({
                    inputRange: [0, 0.25, 0.5, 0.75, 1],
                    outputRange: [0, -8, 8, -8, 0],
                  }),
                }],
              },
            ]}
          >
            {otp.map((digit, i) => {
              const borderColor = borderAnims[i].interpolate({
                inputRange: [0, 1],
                outputRange: [digit ? Colors.onSurface : Colors.outlineVariant, Colors.primary],
              });
              return (
                <Animated.View
                  key={i}
                  style={[styles.otpBox, { borderColor }]}
                >
                  <TextInput
                    ref={(r) => { inputRefs.current[i] = r; }}
                    style={styles.otpInput}
                    value={digit}
                    onChangeText={(t) => handleInput(t, i)}
                    onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                    keyboardType="number-pad"
                    maxLength={1}
                    onFocus={() => focusBorder(i)}
                    onBlur={() => blurBorder(i)}
                    selectTextOnFocus
                  />
                </Animated.View>
              );
            })}
          </Animated.View>

          {/* Resend */}
          <View style={styles.resendRow}>
            {canResend ? (
              <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
                <Text style={styles.resendActive}>Resend OTP</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.resendTimer}>
                Resend in <Text style={styles.timerCount}>{timer}s</Text>
              </Text>
            )}
          </View>

          {/* Verify button */}
          <TouchableOpacity
            style={[styles.verifyBtn, otp.join('').length < OTP_LENGTH && styles.verifyBtnDisabled]}
            onPress={() => router.replace('/(tabs)')}
            activeOpacity={0.85}
          >
            <Text style={styles.verifyText}>Verify & Continue</Text>
          </TouchableOpacity>

          {/* Wrong number */}
          <TouchableOpacity onPress={() => router.back()} style={styles.wrongBtn} activeOpacity={0.7}>
            <Text style={styles.wrongText}>Wrong number? Change it</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, padding: Spacing.lg },
  backButton: {
    width: 40, height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  backIcon: { fontSize: 18, color: Colors.onSurface },
  header: { alignItems: 'center', marginBottom: 40 },
  iconWrap: {
    width: 80, height: 80,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  headerEmoji: { fontSize: 36 },
  title: {
    fontFamily: 'Inter_500Medium',
    fontSize: 26,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    letterSpacing: -0.3,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 22,
  },
  contact: {
    fontFamily: 'Inter_500Medium',
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurface,
  },
  otpRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  otpBox: {
    width: 48, height: 60,
    borderWidth: 1.5,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
    fontSize: 22,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  resendRow: { alignItems: 'center', marginBottom: Spacing.xl },
  resendTimer: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  timerCount: { fontFamily: 'Inter_500Medium', fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  resendActive: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  verifyBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  verifyBtnDisabled: { opacity: 0.4 },
  verifyText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onPrimary,
  },
  wrongBtn: { alignItems: 'center', paddingVertical: 12 },
  wrongText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
});
