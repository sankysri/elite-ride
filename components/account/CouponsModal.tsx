import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface CouponsModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const AVAILABLE_COUPONS = [
  {
    code: 'ELITEFIRST50',
    title: '50% OFF First Executive Ride',
    desc: 'Valid on all Executive & Premium vehicle categories up to ₹150 discount.',
    expiry: 'Expires in 6 days',
    discount: '50% OFF',
  },
  {
    code: 'WEEKEND20',
    title: '20% OFF Weekend Getaways',
    desc: 'Valid on Saturday & Sunday rides anywhere in NCR.',
    expiry: 'Expires Aug 16, 2026',
    discount: '20% OFF',
  },
  {
    code: 'AIRPORT100',
    title: 'Flat ₹100 OFF Airport Transfers',
    desc: 'Applicable for rides originating or ending at IGI Airport Terminal 3.',
    expiry: 'Expires Aug 31, 2026',
    discount: '₹100 OFF',
  },
];

export default function CouponsModal({
  visible,
  onClose,
  onShowToast,
}: CouponsModalProps) {
  const [customCode, setCustomCode] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>('ELITEFIRST50');

  const handleApplyCustom = () => {
    const trimmed = customCode.trim().toUpperCase();
    if (!trimmed) {
      onShowToast('Please enter a coupon code', 'warning');
      return;
    }

    setAppliedCode(trimmed);
    setCustomCode('');
    onShowToast(`Coupon code "${trimmed}" applied to your account!`);
  };

  const handleApplyCoupon = (code: string) => {
    setAppliedCode(code);
    onShowToast(`Coupon "${code}" activated for next ride!`);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Coupons & Offers</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Custom Promo Code Input */}
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>ENTER PROMO CODE</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={customCode}
                onChangeText={setCustomCode}
                placeholder="e.g. SUMMER2026"
                autoCapitalize="characters"
                placeholderTextColor={Colors.outline}
              />
              <TouchableOpacity
                style={styles.applyInputBtn}
                onPress={handleApplyCustom}
                activeOpacity={0.8}
              >
                <Text style={styles.applyInputBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Active Applied Banner */}
          {appliedCode && (
            <View style={styles.activeBanner}>
              <Text style={{ fontSize: 20, marginRight: Spacing.sm }}>🎉</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.activeBannerTitle}>Active Coupon Applied</Text>
                <Text style={styles.activeBannerSub}>{appliedCode} will be applied automatically at checkout</Text>
              </View>
              <TouchableOpacity onPress={() => { setAppliedCode(null); onShowToast('Coupon removed', 'info'); }}>
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* List of Available Coupons */}
          <Text style={styles.sectionTitle}>Available Offers ({AVAILABLE_COUPONS.length})</Text>
          {AVAILABLE_COUPONS.map((item) => {
            const isApplied = appliedCode === item.code;
            return (
              <View key={item.code} style={[styles.couponCard, isApplied && styles.couponCardActive]}>
                <View style={styles.couponTop}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.discount}</Text>
                  </View>
                  <Text style={styles.codeText}>{item.code}</Text>
                </View>

                <Text style={styles.couponTitle}>{item.title}</Text>
                <Text style={styles.couponDesc}>{item.desc}</Text>

                <View style={styles.couponFooter}>
                  <Text style={styles.expiryText}>⏰ {item.expiry}</Text>
                  <TouchableOpacity
                    style={[styles.applyBtn, isApplied && styles.applyBtnActive]}
                    onPress={() => handleApplyCoupon(item.code)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.applyBtnText, isApplied && styles.applyBtnTextActive]}>
                      {isApplied ? 'Applied ✓' : 'Apply Offer'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '40',
    backgroundColor: Colors.surfaceContainerLowest,
  },
  headerTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleLg,
    fontWeight: FontWeight.bold, color: Colors.onSurface,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { fontSize: 16, color: Colors.onSurfaceVariant, fontWeight: FontWeight.bold },
  content: { padding: Spacing.lg },
  inputCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.lg, borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  inputLabel: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm,
    fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant,
    letterSpacing: 0.5, marginBottom: Spacing.sm,
  },
  inputRow: { flexDirection: 'row', gap: Spacing.sm },
  input: {
    flex: 1, backgroundColor: Colors.background,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.md,
    paddingVertical: 10, fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd, color: Colors.onSurface,
  },
  applyInputBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm, justifyContent: 'center',
  },
  applyInputBtnText: { fontFamily: 'Inter_500Medium', color: Colors.onPrimary, fontWeight: FontWeight.bold },
  activeBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.successContainer, padding: Spacing.md,
    borderRadius: BorderRadius.md, marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.success + '40',
  },
  activeBannerTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.success },
  activeBannerSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  removeText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.error, fontWeight: FontWeight.bold },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  couponCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.lg,
    marginBottom: Spacing.md, borderWidth: 1,
    borderColor: Colors.outlineVariant + '40', ...Shadow.sm,
  },
  couponCardActive: { borderColor: Colors.success, borderWidth: 1.5 },
  couponTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.xs },
  badge: { backgroundColor: Colors.tertiaryFixed, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
  badgeText: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.onTertiaryFixed },
  codeText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.accent, letterSpacing: 1 },
  couponTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onSurface, marginTop: 4 },
  couponDesc: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant, marginTop: 4 },
  couponFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.md },
  expiryText: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.outline },
  applyBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.full },
  applyBtnActive: { backgroundColor: Colors.successContainer },
  applyBtnText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onPrimary, fontWeight: FontWeight.bold },
  applyBtnTextActive: { color: Colors.success },
});
