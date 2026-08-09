import React, { useState } from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, ScrollView, ActivityIndicator,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface Props {
  visible: boolean;
  currentBalance: number;
  onClose: () => void;
  onTransferSuccess: (amount: number, recipient: string) => void;
}

export default function TransferMoneyModal({
  visible,
  currentBalance,
  onClose,
  onTransferSuccess,
}: Props) {
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numAmount = parseFloat(amount) || 0;

  const handleProceed = () => {
    if (!recipient.trim()) {
      setError('Please enter a valid UPI ID or Bank Account Number');
      return;
    }
    if (numAmount < 50) {
      setError('Minimum transfer amount is ₹50');
      return;
    }
    if (numAmount > currentBalance) {
      setError('Insufficient wallet balance');
      return;
    }

    setError(null);
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      onTransferSuccess(numAmount, recipient);
      onClose();
    }, 1200);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Transfer / Withdraw Money</Text>
              <Text style={styles.subTitle}>Available Balance: ₹{currentBalance.toLocaleString('en-IN')}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.card}>
              <Text style={styles.inputLabel}>RECIPIENT UPI ID / BANK ACCOUNT</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. name@upi or Account No."
                placeholderTextColor={Colors.outlineVariant}
                value={recipient}
                onChangeText={(v) => {
                  setRecipient(v);
                  if (error) setError(null);
                }}
              />

              <Text style={[styles.inputLabel, { marginTop: Spacing.md }]}>AMOUNT TO TRANSFER (₹)</Text>
              <View style={styles.inputRow}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={Colors.outlineVariant}
                  value={amount}
                  onChangeText={(v) => {
                    setAmount(v.replace(/[^0-9]/g, ''));
                    if (error) setError(null);
                  }}
                />
              </View>

              {error && <Text style={styles.errorTxt}>{error}</Text>}
            </View>

            <View style={styles.infoBox}>
              <Text style={{ fontSize: 18 }}>ℹ️</Text>
              <Text style={styles.infoTxt}>
                Transfers to UPI handles and linked bank accounts are free of charge. Transfers are processed within 5 minutes.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleProceed}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color={Colors.onPrimary} />
              ) : (
                <Text style={styles.submitBtnTxt}>
                  Transfer ₹{numAmount ? numAmount.toLocaleString('en-IN') : '0'} Now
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
    maxHeight: '85%',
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
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  inputLabel: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5, marginBottom: 6 },
  textInput: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, color: Colors.onSurface,
    backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md, paddingVertical: 12,
    borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, borderBottomWidth: 2, borderBottomColor: Colors.primary, paddingBottom: 4 },
  currencySymbol: { fontFamily: 'Inter_500Medium', fontSize: 32, fontWeight: FontWeight.bold, color: Colors.onSurface },
  amountInput: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: 36, fontWeight: FontWeight.bold, color: Colors.onSurface, padding: 0 },
  errorTxt: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.error, marginTop: Spacing.xs },
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surfaceContainerLow, padding: Spacing.md, borderRadius: BorderRadius.md },
  infoTxt: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  footer: { padding: Spacing.xl, backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30' },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', ...Shadow.md },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
