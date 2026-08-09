import React from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface TransactionItem {
  id: string;
  type: 'debit' | 'credit';
  icon: string;
  title: string;
  sub: string;
  amount: string;
  category?: string;
  paymentSource?: string;
  refId?: string;
  status?: string;
}

interface Props {
  visible: boolean;
  transaction: TransactionItem | null;
  onClose: () => void;
  onCopyRef: (refId: string) => void;
}

export default function TransactionDetailsModal({
  visible,
  transaction,
  onClose,
  onCopyRef,
}: Props) {
  if (!transaction) return null;

  const isCredit = transaction.type === 'credit';
  const refCode = transaction.refId || `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Transaction Invoice</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Amount Hero Badge */}
            <View style={styles.heroCard}>
              <View style={[styles.iconWrap, isCredit && styles.iconWrapCredit]}>
                <Text style={{ fontSize: 28 }}>{transaction.icon}</Text>
              </View>
              <Text style={styles.txTitle}>{transaction.title}</Text>
              <Text style={styles.txDate}>{transaction.sub}</Text>

              <Text style={[styles.txAmount, isCredit && styles.txAmountCredit]}>
                {transaction.amount}
              </Text>

              <View style={styles.statusBadge}>
                <Text style={styles.statusTxt}>✓ Successful</Text>
              </View>
            </View>

            {/* Details Breakdown */}
            <View style={styles.card}>
              <Text style={styles.sectionHeader}>TRANSACTION METADATA</Text>
              <View style={styles.row}>
                <Text style={styles.label}>Reference ID</Text>
                <TouchableOpacity
                  style={styles.refRow}
                  onPress={() => onCopyRef(refCode)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.value}>{refCode}</Text>
                  <Text style={styles.copyTxt}>📋</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Payment Type</Text>
                <Text style={styles.value}>{isCredit ? 'Credit / Deposit' : 'Debit / Ride Charge'}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Payment Method</Text>
                <Text style={styles.value}>{transaction.paymentSource || 'EliteRide Wallet'}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Category</Text>
                <Text style={styles.value}>{transaction.category || 'Ride Payment'}</Text>
              </View>
            </View>

            {/* Security Footer Note */}
            <View style={styles.infoBox}>
              <Text style={{ fontSize: 16 }}>🛡️</Text>
              <Text style={styles.infoTxt}>
                Verified by EliteRide Digital Financial Security. Tax invoice receipt stored on cloud.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.closeFullBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.closeFullTxt}>Close Invoice</Text>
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
    maxHeight: '82%',
    paddingTop: Spacing.lg,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '30',
  },
  title: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center' },
  closeTxt: { fontSize: 14, color: Colors.onSurfaceVariant, fontWeight: FontWeight.bold },
  scroll: { padding: Spacing.xl },
  heroCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.xl,
    alignItems: 'center', marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  iconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  iconWrapCredit: { backgroundColor: Colors.successContainer },
  txTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  txDate: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  txAmount: { fontFamily: 'Inter_500Medium', fontSize: 32, fontWeight: FontWeight.bold, color: Colors.onSurface, marginVertical: Spacing.md },
  txAmountCredit: { color: Colors.success },
  statusBadge: { backgroundColor: Colors.successContainer, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: 4 },
  statusTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm, fontWeight: FontWeight.bold, color: Colors.success },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  sectionHeader: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5, marginBottom: Spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '20' },
  label: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  value: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  refRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyTxt: { fontSize: 14 },
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surfaceContainerLow, padding: Spacing.md, borderRadius: BorderRadius.md },
  infoTxt: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  footer: { padding: Spacing.xl, backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30' },
  closeFullBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', ...Shadow.md },
  closeFullTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
