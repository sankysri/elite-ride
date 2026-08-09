import React, { useState } from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView, ActivityIndicator,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface Props {
  visible: boolean;
  rewardPoints: number;
  onClose: () => void;
  onRedeemSuccess: (pointsRedeemed: number, cashValue: number) => void;
}

export default function RedeemPointsModal({
  visible,
  rewardPoints,
  onClose,
  onRedeemSuccess,
}: Props) {
  const [selectedPoints, setSelectedPoints] = useState(500);
  const [loading, setLoading] = useState(false);

  // Conversion formula: 100 points = ₹5
  const cashValue = (selectedPoints / 100) * 5;

  const handleRedeem = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onRedeemSuccess(selectedPoints, cashValue);
      onClose();
    }, 1000);
  };

  const pointOptions = [200, 500, 1000, 1200].filter((p) => p <= rewardPoints);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Redeem Reward Points</Text>
              <Text style={styles.subTitle}>Available: {rewardPoints.toLocaleString()} Points</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Conversion Display Card */}
            <View style={styles.card}>
              <Text style={styles.conversionLabel}>POINTS TO CONVERT</Text>
              <Text style={styles.pointsValue}>⭐ {selectedPoints} Points</Text>
              <View style={styles.arrowRow}>
                <Text style={styles.arrowIcon}>↓</Text>
                <Text style={styles.rateTxt}>(Rate: 100 pts = ₹5 Wallet Cash)</Text>
              </View>
              <Text style={styles.conversionLabel}>INSTANT WALLET CASH</Text>
              <Text style={styles.cashValue}>+₹{cashValue.toFixed(2)}</Text>
            </View>

            {/* Quick point chips */}
            <Text style={styles.sectionHeader}>SELECT POINTS AMOUNT</Text>
            <View style={styles.chipGrid}>
              {pointOptions.map((pts) => {
                const active = selectedPoints === pts;
                return (
                  <TouchableOpacity
                    key={pts}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setSelectedPoints(pts)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{pts} Points</Text>
                    <Text style={[styles.chipSub, active && styles.chipSubActive]}>= ₹{(pts / 100) * 5}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleRedeem}
              disabled={loading || rewardPoints < 100}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color={Colors.onPrimary} />
              ) : (
                <Text style={styles.submitBtnTxt}>
                  Redeem {selectedPoints} Points for ₹{cashValue} Cash
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '80%',
    paddingTop: Spacing.lg,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '30',
  },
  title: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  subTitle: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center' },
  closeTxt: { fontSize: 14, color: Colors.onSurfaceVariant, fontWeight: FontWeight.bold },
  scroll: { padding: Spacing.xl },
  card: {
    backgroundColor: Colors.tertiaryContainer,
    borderRadius: BorderRadius.lg, padding: Spacing.xl,
    alignItems: 'center', marginBottom: Spacing.lg,
  },
  conversionLabel: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.onTertiaryContainer, letterSpacing: 0.5 },
  pointsValue: { fontFamily: 'Inter_500Medium', fontSize: 28, fontWeight: FontWeight.bold, color: Colors.tertiaryFixed, marginVertical: 4 },
  arrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 8 },
  arrowIcon: { fontSize: 20, color: Colors.onTertiaryContainer },
  rateTxt: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onTertiaryContainer },
  cashValue: { fontFamily: 'Inter_500Medium', fontSize: 36, fontWeight: FontWeight.bold, color: Colors.success, marginTop: 4 },
  sectionHeader: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5, marginBottom: Spacing.sm },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  chip: {
    flex: 1, minWidth: '45%', paddingVertical: 12, paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest, alignItems: 'center',
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  chipTxtActive: { color: Colors.onPrimary },
  chipSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  chipSubActive: { color: Colors.onPrimary + 'CC' },
  footer: { padding: Spacing.xl, backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30' },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', ...Shadow.md },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
