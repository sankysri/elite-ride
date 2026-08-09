import React, { useState } from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView, Switch,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (enabled: boolean, threshold: number, amount: number) => void;
}

export default function AutoTopUpModal({ visible, onClose, onSave }: Props) {
  const [enabled, setEnabled] = useState(true);
  const [threshold, setThreshold] = useState(200);
  const [amount, setAmount] = useState(500);

  const handleSave = () => {
    onSave(enabled, threshold, amount);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Auto Top-Up Settings</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Toggle Card */}
            <View style={styles.card}>
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Enable Auto Top-Up</Text>
                  <Text style={styles.cardSub}>Automatically reload your wallet when balance drops low.</Text>
                </View>
                <Switch
                  value={enabled}
                  onValueChange={setEnabled}
                  trackColor={{ false: Colors.outlineVariant, true: Colors.primary }}
                  thumbColor={Colors.surface}
                />
              </View>
            </View>

            {enabled && (
              <>
                <Text style={styles.sectionHeader}>MINIMUM BALANCE THRESHOLD</Text>
                <View style={styles.chipGrid}>
                  {[100, 200, 500].map((val) => {
                    const active = threshold === val;
                    return (
                      <TouchableOpacity
                        key={val}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => setThreshold(val)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>₹{val}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.sectionHeader}>AUTO RELOAD AMOUNT</Text>
                <View style={styles.chipGrid}>
                  {[500, 1000, 2000].map((val) => {
                    const active = amount === val;
                    return (
                      <TouchableOpacity
                        key={val}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => setAmount(val)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>₹{val}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.submitBtn} onPress={handleSave} activeOpacity={0.8}>
              <Text style={styles.submitBtnTxt}>Save Auto Top-Up Settings</Text>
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
    maxHeight: '75%',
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
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  cardTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  cardSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  sectionHeader: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5, marginBottom: Spacing.sm },
  chipGrid: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  chip: {
    flex: 1, paddingVertical: 12, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest, alignItems: 'center',
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  chipTxtActive: { color: Colors.onPrimary },
  footer: { padding: Spacing.xl, backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30' },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', ...Shadow.md },
  submitBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
