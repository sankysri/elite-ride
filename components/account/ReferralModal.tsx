import React from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, Share
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface ReferralModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const REFERRAL_CODE = 'SAURABH100';

export default function ReferralModal({
  visible,
  onClose,
  onShowToast,
}: ReferralModalProps) {
  const handleCopyCode = () => {
    onShowToast(`Referral code "${REFERRAL_CODE}" copied to clipboard!`);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Use my invite code ${REFERRAL_CODE} to get ₹100 OFF your first luxury ride on EliteRide! Download now: https://eliteride.app/invite/${REFERRAL_CODE}`,
        title: 'Join EliteRide VIP',
      });
      onShowToast('Share sheet opened!', 'info');
    } catch (error) {
      onShowToast('Could not share invite link', 'warning');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Refer & Earn</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Header Banner */}
          <View style={styles.banner}>
            <Text style={{ fontSize: 50, marginBottom: Spacing.xs }}>🎁</Text>
            <Text style={styles.bannerTitle}>Earn ₹100 Per Friend</Text>
            <Text style={styles.bannerSub}>
              Give your friends ₹100 OFF their first ride and get ₹100 credited straight to your Elite Wallet!
            </Text>
          </View>

          {/* Referral Code Box */}
          <View style={styles.codeCard}>
            <Text style={styles.codeLabel}>YOUR UNIQUE REFERRAL CODE</Text>
            <View style={styles.codeRow}>
              <Text style={styles.codeText}>{REFERRAL_CODE}</Text>
              <TouchableOpacity style={styles.copyBtn} onPress={handleCopyCode} activeOpacity={0.8}>
                <Text style={styles.copyBtnText}>Copy Code</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Share Action */}
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.8}>
            <Text style={styles.shareBtnText}>📲 Share Invite Link with Friends</Text>
          </TouchableOpacity>

          {/* Earnings Stats */}
          <View style={styles.statsCard}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>5</Text>
              <Text style={styles.statLabel}>Friends Joined</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>₹500</Text>
              <Text style={styles.statLabel}>Total Bonus Earned</Text>
            </View>
          </View>

          {/* How It Works */}
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.stepsCard}>
            <View style={styles.stepRow}>
              <View style={styles.stepNumBox}><Text style={styles.stepNum}>1</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>Share your referral code</Text>
                <Text style={styles.stepDesc}>Send your code or link to friends via WhatsApp, SMS, or Social Media.</Text>
              </View>
            </View>
            <View style={styles.stepDivider} />
            <View style={styles.stepRow}>
              <View style={styles.stepNumBox}><Text style={styles.stepNum}>2</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>Friend signs up & books</Text>
                <Text style={styles.stepDesc}>Your friend gets ₹100 discount applied instantly on their 1st trip.</Text>
              </View>
            </View>
            <View style={styles.stepDivider} />
            <View style={styles.stepRow}>
              <View style={styles.stepNumBox}><Text style={styles.stepNum}>3</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>You get ₹100 Bonus</Text>
                <Text style={styles.stepDesc}>Once their ride completes, ₹100 is automatically added to your wallet!</Text>
              </View>
            </View>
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
  banner: {
    alignItems: 'center', backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.xl, borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  bannerTitle: {
    fontFamily: 'Inter_500Medium', fontSize: 22,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: 4,
  },
  bannerSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant, textAlign: 'center',
  },
  codeCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.lg, borderRadius: BorderRadius.md,
    marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  codeLabel: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm,
    fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant,
    letterSpacing: 0.5, marginBottom: Spacing.sm,
  },
  codeRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLow, paddingHorizontal: Spacing.md,
    paddingVertical: 10, borderRadius: BorderRadius.sm, borderWidth: 1,
    borderColor: Colors.accent + '40',
  },
  codeText: {
    fontFamily: 'Inter_500Medium', fontSize: 20,
    fontWeight: FontWeight.bold, color: Colors.accent, letterSpacing: 2,
  },
  copyBtn: {
    backgroundColor: Colors.accent, paddingHorizontal: Spacing.md,
    paddingVertical: 6, borderRadius: BorderRadius.sm,
  },
  copyBtnText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.white, fontWeight: FontWeight.bold },
  shareBtn: {
    backgroundColor: Colors.primary, paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md, alignItems: 'center',
    marginBottom: Spacing.lg, ...Shadow.sm,
  },
  shareBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onPrimary,
  },
  statsCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.lg, borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNum: { fontFamily: 'Inter_500Medium', fontSize: 24, fontWeight: FontWeight.bold, color: Colors.primary },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: Colors.outlineVariant + '40' },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  stepsCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start' },
  stepNumBox: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.primary, alignItems: 'center',
    justifyContent: 'center', marginRight: Spacing.md, marginTop: 2,
  },
  stepNum: { fontFamily: 'Inter_500Medium', color: Colors.onPrimary, fontWeight: FontWeight.bold },
  stepTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  stepDesc: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  stepDivider: { height: 1, backgroundColor: Colors.outlineVariant + '40', marginVertical: Spacing.md },
});
