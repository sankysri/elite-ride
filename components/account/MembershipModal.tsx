import React from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface MembershipModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const GOLD_BENEFITS = [
  { icon: '✨', title: 'Zero Cancellation Fees', desc: 'Cancel anytime up to 5 mins before pickup without any penalty' },
  { icon: '🚀', title: 'Priority Dispatch', desc: 'Get matched with top-rated drivers 40% faster during peak hours' },
  { icon: '🎁', title: '2x Reward Points', desc: 'Earn double points on every executive & premium ride' },
  { icon: '🎧', title: '24/7 Dedicated Concierge', desc: 'Direct line to VIP support agents with instant resolution' },
  { icon: '🚗', title: 'Free Upgrades', desc: '2 complimentary upgrades to Luxury SUV per month' },
];

export default function MembershipModal({
  visible,
  onClose,
  onShowToast,
}: MembershipModalProps) {
  const handleUpgrade = () => {
    onShowToast('Upgrade request to Platinum VIP submitted!', 'info');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Membership Details</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Card */}
          <View style={styles.memberCard}>
            <View style={styles.cardTop}>
              <Text style={styles.cardBadge}>CURRENT TIER</Text>
              <Text style={styles.cardTitle}>🏆 EliteRide Gold</Text>
            </View>
            <Text style={styles.cardSub}>Status: ACTIVE • Renews Aug 14, 2026</Text>
            <View style={styles.cardDivider} />
            <Text style={styles.cardFooter}>Subscriber ID: #ER-GOLD-9481</Text>
          </View>

          {/* Benefits Header */}
          <Text style={styles.sectionTitle}>Your Active Gold Perks</Text>
          <View style={styles.benefitsList}>
            {GOLD_BENEFITS.map((item, idx) => (
              <View key={idx} style={styles.benefitRow}>
                <View style={styles.benefitIconBox}>
                  <Text style={{ fontSize: 22 }}>{item.icon}</Text>
                </View>
                <View style={styles.benefitBody}>
                  <Text style={styles.benefitTitle}>{item.title}</Text>
                  <Text style={styles.benefitDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Upgrade Banner */}
          <View style={styles.upgradeBanner}>
            <Text style={styles.upgradeTitle}>👑 Upgrade to Platinum VIP</Text>
            <Text style={styles.upgradeDesc}>
              Unlock unlimited luxury SUV upgrades, airport lounge vouchers, and zero wait times globally.
            </Text>
            <TouchableOpacity style={styles.upgradeBtn} onPress={handleUpgrade} activeOpacity={0.8}>
              <Text style={styles.upgradeBtnText}>Upgrade for ₹499/mo</Text>
            </TouchableOpacity>
          </View>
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
  memberCard: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    marginBottom: Spacing.xl, ...Shadow.md,
  },
  cardTop: { marginBottom: Spacing.sm },
  cardBadge: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm,
    color: Colors.tertiaryFixed, fontWeight: FontWeight.bold, letterSpacing: 1,
  },
  cardTitle: {
    fontFamily: 'Inter_500Medium', fontSize: 24,
    fontWeight: FontWeight.bold, color: Colors.onPrimary, marginTop: 4,
  },
  cardSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onPrimaryContainer, marginTop: 2,
  },
  cardDivider: { height: 1, backgroundColor: Colors.onPrimaryContainer + '30', marginVertical: Spacing.md },
  cardFooter: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.onPrimaryContainer + 'AA',
  },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  benefitsList: { marginBottom: Spacing.xl },
  benefitRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.lg, borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  benefitIconBox: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  benefitBody: { flex: 1 },
  benefitTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onSurface,
  },
  benefitDesc: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant, marginTop: 2,
  },
  upgradeBanner: {
    backgroundColor: Colors.tertiaryContainer,
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    marginBottom: Spacing.xl, ...Shadow.sm,
  },
  upgradeTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleLg,
    fontWeight: FontWeight.bold, color: Colors.tertiaryFixed, marginBottom: Spacing.xs,
  },
  upgradeDesc: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onTertiaryContainer, marginBottom: Spacing.lg,
  },
  upgradeBtn: {
    backgroundColor: Colors.tertiaryFixed, paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md, alignItems: 'center',
  },
  upgradeBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onTertiaryFixed,
  },
});
