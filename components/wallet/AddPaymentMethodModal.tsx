import React, { useState } from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, ScrollView, ActivityIndicator,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface PaymentMethodItem {
  icon: string;
  label: string;
  sub: string;
  default?: boolean;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onAddMethod: (method: PaymentMethodItem) => void;
}

export default function AddPaymentMethodModal({ visible, onClose, onAddMethod }: Props) {
  const [tab, setTab] = useState<'upi' | 'card'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (tab === 'upi') {
      if (!upiId.includes('@') || upiId.length < 5) {
        setError('Please enter a valid UPI ID (e.g. name@upi)');
        return;
      }
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        onAddMethod({
          icon: '🏦',
          label: 'UPI Handle',
          sub: upiId.toLowerCase(),
          default: false,
        });
        onClose();
      }, 1000);
    } else {
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setError('Please enter a valid 16-digit Card Number');
        return;
      }
      if (!cardHolder.trim()) {
        setError('Please enter Cardholder Name');
        return;
      }
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        const last4 = cardNumber.slice(-4) || '8842';
        onAddMethod({
          icon: '💳',
          label: `${cardHolder.trim()} Card`,
          sub: `**** ${last4}`,
          default: false,
        });
        onClose();
      }, 1000);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Add Payment Method</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Type selector */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, tab === 'upi' && styles.tabBtnActive]}
              onPress={() => {
                setTab('upi');
                setError(null);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabTxt, tab === 'upi' && styles.tabTxtActive]}>⚡ UPI Handle</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, tab === 'card' && styles.tabBtnActive]}
              onPress={() => {
                setTab('card');
                setError(null);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabTxt, tab === 'card' && styles.tabTxtActive]}>💳 Credit / Debit Card</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {tab === 'upi' ? (
              <View style={styles.card}>
                <Text style={styles.inputLabel}>ENTER VPA / UPI ID</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. yourname@ybl, mobile@paytm"
                  placeholderTextColor={Colors.outlineVariant}
                  value={upiId}
                  onChangeText={(v) => {
                    setUpiId(v);
                    if (error) setError(null);
                  }}
                  autoCapitalize="none"
                />
                <Text style={styles.hintTxt}>Supported apps: PhonePe, GPay, Paytm, BHIM, CRED</Text>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.inputLabel}>CARD NUMBER</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="4532 0123 4567 8901"
                  placeholderTextColor={Colors.outlineVariant}
                  keyboardType="numeric"
                  maxLength={19}
                  value={cardNumber}
                  onChangeText={(v) => {
                    setCardNumber(v);
                    if (error) setError(null);
                  }}
                />

                <Text style={[styles.inputLabel, { marginTop: Spacing.md }]}>CARDHOLDER NAME</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Saurabh Sharma"
                  placeholderTextColor={Colors.outlineVariant}
                  value={cardHolder}
                  onChangeText={(v) => {
                    setCardHolder(v);
                    if (error) setError(null);
                  }}
                />

                <View style={{ flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>EXPIRY (MM/YY)</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="08/29"
                      placeholderTextColor={Colors.outlineVariant}
                      keyboardType="numeric"
                      maxLength={5}
                      value={expiry}
                      onChangeText={setExpiry}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>CVV</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="***"
                      placeholderTextColor={Colors.outlineVariant}
                      keyboardType="numeric"
                      secureTextEntry
                      maxLength={4}
                    />
                  </View>
                </View>
              </View>
            )}

            {error && <Text style={styles.errorTxt}>{error}</Text>}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSave}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color={Colors.onPrimary} />
              ) : (
                <Text style={styles.submitBtnTxt}>Save Payment Method</Text>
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
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center' },
  closeTxt: { fontSize: 14, color: Colors.onSurfaceVariant, fontWeight: FontWeight.bold },
  tabRow: { flexDirection: 'row', paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, gap: Spacing.md },
  tabBtn: {
    flex: 1, paddingVertical: 10, borderRadius: BorderRadius.full,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    alignItems: 'center', backgroundColor: Colors.surfaceContainerLow,
  },
  tabBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  tabTxtActive: { color: Colors.onPrimary, fontWeight: FontWeight.bold },
  scroll: { padding: Spacing.xl },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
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
  hintTxt: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: Spacing.sm },
  errorTxt: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.error, marginTop: Spacing.md },
  footer: { padding: Spacing.xl, backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30' },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', ...Shadow.md },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
