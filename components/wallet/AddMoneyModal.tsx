import React, { useState } from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, ScrollView, ActivityIndicator,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface Props {
  visible: boolean;
  currentBalance: number;
  onClose: () => void;
  onAddSuccess: (amount: number, method: string) => void;
}

const PRESET_AMOUNTS = [100, 200, 500, 1000, 2000, 5000];

const PAYMENT_SOURCES = [
  { id: 'card_1', icon: '💳', name: 'HDFC Credit Card (**** 4291)' },
  { id: 'upi_1', icon: '📱', name: 'PhonePe UPI (saurabh@ybl)' },
  { id: 'upi_2', icon: '⚡', name: 'Google Pay UPI' },
  { id: 'nb_1', icon: '🏦', name: 'Net Banking (ICICI Bank)' },
];

export default function AddMoneyModal({
  visible,
  currentBalance,
  onClose,
  onAddSuccess,
}: Props) {
  const [amount, setAmount] = useState('500');
  const [selectedSource, setSelectedSource] = useState('card_1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numAmount = parseFloat(amount) || 0;

  const handleProceed = () => {
    if (numAmount < 10) {
      setError('Minimum amount to add is ₹10');
      return;
    }
    if (numAmount > 50000) {
      setError('Maximum top-up limit is ₹50,000 per transaction');
      return;
    }

    setError(null);
    setLoading(true);

    // Simulate instant payment gateway delay
    setTimeout(() => {
      setLoading(false);
      const sourceObj = PAYMENT_SOURCES.find((s) => s.id === selectedSource);
      onAddSuccess(numAmount, sourceObj?.name || 'Saved Payment Method');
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
              <Text style={styles.title}>Top-Up Wallet</Text>
              <Text style={styles.subTitle}>Current Balance: ₹{currentBalance.toLocaleString('en-IN')}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Amount Input Card */}
            <View style={styles.card}>
              <Text style={styles.inputLabel}>ENTER AMOUNT (₹)</Text>
              <View style={styles.inputRow}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={(val) => {
                    setAmount(val.replace(/[^0-9]/g, ''));
                    if (error) setError(null);
                  }}
                  placeholder="0"
                  placeholderTextColor={Colors.outlineVariant}
                />
              </View>

              {error && <Text style={styles.errorTxt}>{error}</Text>}

              {/* Quick Preset Amount Chips */}
              <Text style={styles.chipLabel}>Or select quick amount:</Text>
              <View style={styles.chipGrid}>
                {PRESET_AMOUNTS.map((val) => {
                  const active = numAmount === val;
                  return (
                    <TouchableOpacity
                      key={val}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => {
                        setAmount(val.toString());
                        setError(null);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>+₹{val}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Payment Source Selection */}
            <Text style={styles.sectionHeader}>PAYMENT SOURCE</Text>
            <View style={styles.sourceList}>
              {PAYMENT_SOURCES.map((source) => {
                const isSelected = selectedSource === source.id;
                return (
                  <TouchableOpacity
                    key={source.id}
                    style={[styles.sourceRow, isSelected && styles.sourceRowSelected]}
                    onPress={() => setSelectedSource(source.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 22 }}>{source.icon}</Text>
                    <Text style={styles.sourceName}>{source.name}</Text>
                    <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Security note */}
            <View style={styles.securityNote}>
              <Text style={{ fontSize: 16 }}>🔒</Text>
              <Text style={styles.securityTxt}>
                100% Encrypted & Secure Payment Gateway. Funds are credited instantly.
              </Text>
            </View>
          </ScrollView>

          {/* Footer Submit Button */}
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
                  Add ₹{numAmount ? numAmount.toLocaleString('en-IN') : '0'} to Wallet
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
    maxHeight: '88%',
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
  inputLabel: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5, marginBottom: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, borderBottomWidth: 2, borderBottomColor: Colors.primary, paddingBottom: 4 },
  currencySymbol: { fontFamily: 'Inter_500Medium', fontSize: 32, fontWeight: FontWeight.bold, color: Colors.onSurface },
  input: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: 36, fontWeight: FontWeight.bold, color: Colors.onSurface, padding: 0 },
  errorTxt: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.error, marginTop: Spacing.xs },
  chipLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: Spacing.md, marginBottom: Spacing.sm },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLow,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  chipTxtActive: { color: Colors.onPrimary, fontWeight: FontWeight.bold },
  sectionHeader: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5, marginBottom: Spacing.sm },
  sourceList: { gap: Spacing.sm, marginBottom: Spacing.lg },
  sourceRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  sourceRowSelected: { borderColor: Colors.accent, backgroundColor: Colors.accentLight },
  sourceName: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  radioCircleSelected: { borderColor: Colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.accent },
  securityNote: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.successContainer + '60', padding: Spacing.md, borderRadius: BorderRadius.md },
  securityTxt: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.success },
  footer: { padding: Spacing.xl, backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30' },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', ...Shadow.md },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
