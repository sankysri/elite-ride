import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  ScrollView, Animated, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const RATINGS = [1, 2, 3, 4, 5];

export default function RideCompleteScreen() {
  const [rating, setRating] = useState(5);
  const checkScale = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  useEffect(() => {
    Animated.sequence([
      Animated.spring(checkScale, { toValue: 1, tension: 60, friction: 6, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* Success check */}
        <Animated.View style={[styles.checkWrap, { transform: [{ scale: checkScale }] }]}>
          <View style={styles.checkCircle}>
            <Text style={styles.checkIcon}>✓</Text>
          </View>
          <View style={styles.checkRing} />
        </Animated.View>

        <Text style={styles.title}>Ride Complete!</Text>
        <Text style={styles.subtitle}>You have arrived at your destination.</Text>

        {/* Fare card */}
        <Animated.View style={[styles.fareCard, { opacity: cardOpacity }]}>
          <View style={styles.fareHeader}>
            <Text style={styles.fareHeaderLabel}>Total Fare</Text>
            <View style={styles.paymentBadge}>
              <Text style={styles.paymentBadgeText}>💳 Paid via Card</Text>
            </View>
          </View>
          <Text style={styles.fareAmount}>₹149.00</Text>

          <View style={styles.fareBreakdown}>
            {[
              ['Base fare', '₹80'],
              ['Distance (12.4 km)', '₹62'],
              ['Taxes & fees', '₹12'],
              ['Coupon discount', '-₹5'],
            ].map(([label, val]) => (
              <View key={label} style={styles.fareRow}>
                <Text style={styles.fareRowLabel}>{label}</Text>
                <Text style={[styles.fareRowVal, label === 'Coupon discount' && styles.fareRowDiscount]}>{val}</Text>
              </View>
            ))}
          </View>

          <View style={styles.fareDivider} />
          <View style={styles.fareTotal}>
            <Text style={styles.fareTotalLabel}>Total</Text>
            <Text style={styles.fareTotalVal}>₹149.00</Text>
          </View>
        </Animated.View>

        {/* Trip summary */}
        <Animated.View style={[styles.summaryCard, { opacity: cardOpacity }]}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryIcon}>📍</Text>
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>Pickup</Text>
              <Text style={styles.summaryVal}>42 Maple Drive, Brooklyn</Text>
            </View>
          </View>
          <View style={styles.summaryLine} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryIcon}>🏁</Text>
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>Drop</Text>
              <Text style={styles.summaryVal}>JFK International Airport</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            {[['⏱️', '28 min', 'Duration'], ['📏', '12.4 km', 'Distance'], ['🚗', 'Prime', 'Ride Type']].map(([icon, val, label]) => (
              <View key={label} style={styles.statItem}>
                <Text style={styles.statIcon}>{icon}</Text>
                <Text style={styles.statVal}>{val}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Rate driver */}
        <Animated.View style={[styles.rateCard, { opacity: cardOpacity }]}>
          <View style={styles.driverRow}>
            <View style={styles.driverAvatar}><Text style={{ fontSize: 28 }}>👨‍✈️</Text></View>
            <View>
              <Text style={styles.driverName}>Arjun Kumar</Text>
              <Text style={styles.driverCar}>Toyota Camry • DL 5S 2024</Text>
            </View>
          </View>
          <Text style={styles.ratePrompt}>How was your ride?</Text>
          <View style={styles.starsRow}>
            {RATINGS.map((r) => (
              <TouchableOpacity key={r} onPress={() => setRating(r)} activeOpacity={0.7}>
                <Text style={[styles.star, r <= rating && styles.starActive]}>★</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.rateHint}>
            {rating >= 5 ? '🎉 Excellent! Loved it!' : rating >= 4 ? '😊 Good ride!' : rating >= 3 ? '😐 Average' : '😕 Could be better'}
          </Text>
        </Animated.View>

        {/* Actions */}
        <Animated.View style={[styles.actions, { opacity: cardOpacity }]}>
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={() => router.replace('/(tabs)')}
            activeOpacity={0.85}
          >
            <Text style={styles.submitBtnText}>Submit Rating & Go Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.receiptBtn} activeOpacity={0.7}>
            <Text style={styles.receiptBtnText}>📄 View Invoice</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.lg, paddingBottom: 40, alignItems: 'center' },
  checkWrap: { alignItems: 'center', justifyContent: 'center', width: 100, height: 100, marginTop: Spacing.xl, marginBottom: Spacing.md },
  checkCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.success,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.md,
  },
  checkIcon: { fontSize: 38, color: Colors.onPrimary, fontWeight: '700' },
  checkRing: {
    position: 'absolute',
    width: 96, height: 96, borderRadius: 48,
    borderWidth: 2, borderColor: Colors.success + '40',
  },
  title: {
    fontFamily: 'Inter_500Medium',
    fontSize: 26, fontWeight: FontWeight.bold, color: Colors.onSurface,
    letterSpacing: -0.3, marginBottom: Spacing.xs,
  },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant, marginBottom: Spacing.xl },
  fareCard: {
    width: '100%', backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.xl, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    marginBottom: Spacing.md, ...Shadow.sm,
  },
  fareHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  fareHeaderLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  paymentBadge: { backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  paymentBadgeText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurface },
  fareAmount: { fontFamily: 'Inter_500Medium', fontSize: 36, fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.lg },
  fareBreakdown: { gap: Spacing.sm },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between' },
  fareRowLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  fareRowVal: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  fareRowDiscount: { color: Colors.success },
  fareDivider: { height: 1, backgroundColor: Colors.outlineVariant, marginVertical: Spacing.md },
  fareTotal: { flexDirection: 'row', justifyContent: 'space-between' },
  fareTotalLabel: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  fareTotalVal: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  summaryCard: {
    width: '100%', backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.xl, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    marginBottom: Spacing.md, ...Shadow.sm,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, paddingVertical: Spacing.sm },
  summaryIcon: { fontSize: 20, marginTop: 2 },
  summaryLine: { width: 2, height: 16, backgroundColor: Colors.outlineVariant, marginLeft: 10, marginVertical: -4 },
  summaryInfo: {},
  summaryLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  summaryVal: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.medium, color: Colors.onSurface },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing.lg, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '50' },
  statItem: { alignItems: 'center', gap: Spacing.xs },
  statIcon: { fontSize: 22 },
  statVal: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  rateCard: {
    width: '100%', backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.xl, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    marginBottom: Spacing.xl, ...Shadow.sm,
  },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.lg },
  driverAvatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.outlineVariant,
  },
  driverName: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  driverCar: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  ratePrompt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface, marginBottom: Spacing.md },
  starsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.sm },
  star: { fontSize: 36, color: Colors.outlineVariant },
  starActive: { color: '#f59e0b' },
  rateHint: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  actions: { width: '100%', gap: Spacing.sm },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 16, alignItems: 'center',
  },
  submitBtnText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.semiBold, color: Colors.onPrimary },
  receiptBtn: {
    borderRadius: BorderRadius.full, paddingVertical: 14, alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  receiptBtnText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
});
