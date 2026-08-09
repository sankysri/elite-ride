import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface RewardsModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const REWARDS_LIST = [
  { id: 'r1', title: '₹100 Off Next Executive Ride', points: 500, icon: '🎟️', category: 'Ride Voucher' },
  { id: 'r2', title: 'Free Upgrade to Premium Sedan', points: 750, icon: '🚘', category: 'Upgrade' },
  { id: 'r3', title: '₹250 Elite Wallet Cashback', points: 1200, icon: '💰', category: 'Cashback' },
  { id: 'r4', title: 'Airport Lounge Access Pass', points: 1500, icon: '🛫', category: 'Travel Perk' },
];

const HISTORY = [
  { id: 'h1', title: 'Executive Ride to Airport', date: 'Aug 07, 2026', points: '+120 pts', type: 'earn' },
  { id: 'h2', title: 'Redeemed ₹50 Voucher', date: 'Aug 03, 2026', points: '-300 pts', type: 'spend' },
  { id: 'h3', title: 'City Commute Ride', date: 'Jul 29, 2026', points: '+80 pts', type: 'earn' },
];

export default function RewardsModal({
  visible,
  onClose,
  onShowToast,
}: RewardsModalProps) {
  const [points, setPoints] = useState(1450);

  const handleRedeem = (item: typeof REWARDS_LIST[0]) => {
    if (points < item.points) {
      onShowToast(`You need ${item.points - points} more points to redeem this`, 'warning');
      return;
    }

    setPoints((prev) => prev - item.points);
    onShowToast(`Successfully redeemed "${item.title}"!`);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Rewards Dashboard</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Header Points card */}
          <View style={styles.pointsCard}>
            <Text style={styles.pointsBadge}>TOTAL REWARD BALANCE</Text>
            <Text style={styles.pointsNumber}>{points} <Text style={{ fontSize: 20 }}>PTS</Text></Text>
            <Text style={styles.pointsSub}>Tier: Gold Member • 550 pts until Platinum VIP</Text>
            {/* Progress Bar */}
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${(points / 2000) * 100}%` }]} />
            </View>
          </View>

          {/* Redeemable Rewards */}
          <Text style={styles.sectionTitle}>Redeemable Vouchers & Perks</Text>
          <View style={styles.rewardsList}>
            {REWARDS_LIST.map((item) => {
              const canAfford = points >= item.points;
              return (
                <View key={item.id} style={styles.rewardCard}>
                  <View style={styles.rewardIconBox}>
                    <Text style={{ fontSize: 24 }}>{item.icon}</Text>
                  </View>
                  <View style={styles.rewardBody}>
                    <Text style={styles.rewardTitle}>{item.title}</Text>
                    <Text style={styles.rewardPts}>{item.points} Points required</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.redeemBtn, !canAfford && styles.redeemBtnDisabled]}
                    onPress={() => handleRedeem(item)}
                    disabled={!canAfford}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.redeemBtnText, !canAfford && styles.redeemBtnTextDisabled]}>
                      Redeem
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          {/* Points History */}
          <Text style={styles.sectionTitle}>Points Activity Log</Text>
          <View style={styles.historyCard}>
            {HISTORY.map((h, i) => (
              <View key={h.id} style={[styles.historyRow, i < HISTORY.length - 1 && styles.borderBottom]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyTitle}>{h.title}</Text>
                  <Text style={styles.historyDate}>{h.date}</Text>
                </View>
                <Text style={[styles.historyPts, h.type === 'earn' ? styles.ptsEarn : styles.ptsSpend]}>
                  {h.points}
                </Text>
              </View>
            ))}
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
  pointsCard: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.xl,
    padding: Spacing.xl, marginBottom: Spacing.xl, ...Shadow.md,
  },
  pointsBadge: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm,
    color: Colors.primaryFixed, fontWeight: FontWeight.bold, letterSpacing: 1,
  },
  pointsNumber: {
    fontFamily: 'Inter_500Medium', fontSize: 36,
    fontWeight: FontWeight.bold, color: Colors.onPrimary, marginVertical: Spacing.xs,
  },
  pointsSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.primaryFixedDim, marginBottom: Spacing.md,
  },
  progressBg: {
    height: 8, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: Colors.accent },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  rewardsList: { marginBottom: Spacing.xl },
  rewardCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.lg, borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  rewardIconBox: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  rewardBody: { flex: 1, marginRight: Spacing.sm },
  rewardTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface,
  },
  rewardPts: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant, marginTop: 2,
  },
  redeemBtn: {
    backgroundColor: Colors.accent, paddingHorizontal: Spacing.lg,
    paddingVertical: 8, borderRadius: BorderRadius.full,
  },
  redeemBtnDisabled: { backgroundColor: Colors.outlineVariant + '60' },
  redeemBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd,
    fontWeight: FontWeight.bold, color: Colors.white,
  },
  redeemBtnTextDisabled: { color: Colors.outline },
  historyCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, borderWidth: 1,
    borderColor: Colors.outlineVariant + '40', overflow: 'hidden',
  },
  historyRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '40' },
  historyTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  historyDate: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  historyPts: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold },
  ptsEarn: { color: Colors.success },
  ptsSpend: { color: Colors.error },
});
