import React from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface SignOutConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function SignOutConfirmModal({
  visible,
  onClose,
  onConfirm,
}: SignOutConfirmModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={{ fontSize: 44, textAlign: 'center', marginBottom: Spacing.xs }}>🚪</Text>
          <Text style={styles.title}>Sign Out of EliteRide?</Text>
          <Text style={styles.message}>
            You will need to enter your phone number and OTP again to log back in.
          </Text>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.signOutBtn} onPress={onConfirm} activeOpacity={0.8}>
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center', justifyContent: 'center',
    padding: Spacing.xl,
  },
  dialog: {
    width: '100%', backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    alignItems: 'center', ...Shadow.lg,
  },
  title: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleLg,
    fontWeight: FontWeight.bold, color: Colors.onSurface,
    marginBottom: Spacing.xs, textAlign: 'center',
  },
  message: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant, textAlign: 'center',
    marginBottom: Spacing.xl, lineHeight: 20,
  },
  btnRow: { flexDirection: 'row', gap: Spacing.md, width: '100%' },
  cancelBtn: {
    flex: 1, paddingVertical: 14, alignItems: 'center',
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  cancelText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  signOutBtn: {
    flex: 1, paddingVertical: 14, alignItems: 'center',
    borderRadius: BorderRadius.md, backgroundColor: Colors.errorContainer,
    borderWidth: 1, borderColor: Colors.error + '40',
  },
  signOutText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onErrorContainer },
});
