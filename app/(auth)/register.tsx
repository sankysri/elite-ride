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
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  const isValid = name.length > 1 && phone.length >= 10;

  const InputField = ({
    label, value, onChange, placeholder, keyboard, prefix,
  }: any) => (
    <View style={styles.inputBlock}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        {prefix && <Text style={styles.prefix}>{prefix}</Text>}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={Colors.outlineVariant}
          keyboardType={keyboard || 'default'}
          autoCapitalize={keyboard === 'email-address' ? 'none' : 'words'}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top','bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join thousands of riders who trust EliteRide.</Text>

          {/* Avatar placeholder */}
          <TouchableOpacity style={styles.avatarPick} activeOpacity={0.8}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarIcon}>👤</Text>
            </View>
            <View style={styles.cameraBadge}>
              <Text style={styles.cameraIcon}>📷</Text>
            </View>
          </TouchableOpacity>

          <InputField label="Full Name" value={name} onChange={setName} placeholder="Rahul Sharma" />
          <InputField label="Mobile Number" value={phone} onChange={setPhone} placeholder="98765 43210" keyboard="phone-pad" prefix="🇮🇳 +91" />
          <InputField label="Email (optional)" value={email} onChange={setEmail} placeholder="rahul@email.com" keyboard="email-address" />

          {/* Terms */}
          <Text style={styles.terms}>
            By signing up, you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text>
            {' '}and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>.
          </Text>

          <TouchableOpacity
            style={[styles.createBtn, !isValid && styles.createBtnDisabled]}
            onPress={() => router.push({ pathname: '/(auth)/otp', params: { contact: phone, mode: 'phone' } })}
            activeOpacity={0.85}
          >
            <Text style={styles.createBtnText}>Create Account</Text>
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginHint}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} activeOpacity={0.7}>
              <Text style={styles.loginLink}> Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.lg, paddingBottom: 40 },
  backButton: {
    width: 40, height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  backIcon: { fontSize: 18, color: Colors.onSurface },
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
    marginBottom: Spacing.xl,
  },
  avatarPick: { alignSelf: 'center', marginBottom: Spacing.xl, position: 'relative' },
  avatarCircle: {
    width: 88, height: 88,
    borderRadius: 44,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 2, borderColor: Colors.outlineVariant,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarIcon: { fontSize: 40 },
  cameraBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.background,
  },
  cameraIcon: { fontSize: 13 },
  inputBlock: { marginBottom: Spacing.lg },
  label: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurfaceVariant,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  prefix: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyLg,
    color: Colors.onSurface,
    borderRightWidth: 1,
    borderRightColor: Colors.outlineVariant,
  },
  input: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyLg,
    color: Colors.onSurface,
  },
  terms: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  termsLink: { fontFamily: 'Inter_500Medium', fontWeight: FontWeight.semiBold, color: Colors.primary, textDecorationLine: 'underline' },
  createBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  createBtnDisabled: { opacity: 0.4 },
  createBtnText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onPrimary,
  },
  loginRow: { flexDirection: 'row', justifyContent: 'center' },
  loginHint: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  loginLink: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.primary },
});
