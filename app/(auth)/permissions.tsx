import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const PERMISSIONS = [
  {
    icon: '📍',
    title: 'Location Access',
    desc: 'To show nearby drivers and navigate to your destination accurately.',
    key: 'location',
    required: true,
  },
  {
    icon: '🔔',
    title: 'Notifications',
    desc: 'Get ride updates, driver arrival alerts, and exclusive offers.',
    key: 'notifications',
    required: false,
  },
  {
    icon: '📷',
    title: 'Camera',
    desc: 'For profile photo and scanning documents when needed.',
    key: 'camera',
    required: false,
  },
];

export default function PermissionsScreen() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);

  const handleAllowPermissions = async () => {
    setIsRequestingPermission(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        router.push('/(auth)/login');
        return;
      }
      setStatusMessage('Location permission is required to show nearby drivers. Please allow it in Settings.');
    } catch (error) {
      console.log('Location permission error:', error);
      setStatusMessage('Unable to request permission. Please try again.');
    } finally {
      setIsRequestingPermission(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top','bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <Text style={styles.headerIcon}>🔐</Text>
          </View>
          <Text style={styles.title}>App Permissions</Text>
          <Text style={styles.subtitle}>
            EliteRide needs a few permissions to give you the best experience.
          </Text>
        </View>

        {/* Permission cards */}
        <View style={styles.cards}>
          {PERMISSIONS.map((p) => (
            <View key={p.key} style={styles.card}>
              <View style={styles.cardIcon}>
                <Text style={styles.cardIconText}>{p.icon}</Text>
              </View>
              <View style={styles.cardBody}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle}>{p.title}</Text>
                  {p.required && (
                    <View style={styles.requiredBadge}>
                      <Text style={styles.requiredText}>Required</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.cardDesc}>{p.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Privacy note */}
        <View style={styles.privacyNote}>
          <Text style={styles.privacyIcon}>🔒</Text>
          <Text style={styles.privacyText}>
            Your data is encrypted and never sold. You can change permissions anytime in Settings.
          </Text>
        </View>

        {/* CTA */}
        {statusMessage ? (
          <Text style={styles.statusMessage}>{statusMessage}</Text>
        ) : null}

        <TouchableOpacity
          style={styles.allowButton}
          onPress={handleAllowPermissions}
          activeOpacity={0.85}
          disabled={isRequestingPermission}
        >
          <Text style={styles.allowText}>{isRequestingPermission ? 'Requesting...' : 'Allow Permissions'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.laterButton}
          onPress={() => router.push('/(auth)/login')}
          activeOpacity={0.7}
        >
          <Text style={styles.laterText}>Maybe Later</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: {
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  headerIcon: { fontSize: 36 },
  title: {
    fontFamily: 'Inter_500Medium',
    fontSize: 26,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.lg,
  },
  cards: { gap: Spacing.sm, marginBottom: Spacing.lg },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconText: { fontSize: 24 },
  cardBody: { flex: 1 },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  cardTitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurface,
  },
  requiredBadge: {
    backgroundColor: Colors.errorContainer,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  requiredText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    fontWeight: FontWeight.semiBold,
    color: Colors.onErrorContainer,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    lineHeight: 20,
  },
  privacyNote: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  privacyIcon: { fontSize: 16, marginTop: 1 },
  privacyText: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant,
    lineHeight: 18,
  },
  statusMessage: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelMd,
    color: Colors.error,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  allowButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  allowText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onPrimary,
  },
  laterButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  laterText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
  },
});
