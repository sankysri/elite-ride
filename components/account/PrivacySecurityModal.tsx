import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, TextInput, Switch, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface PrivacySecurityModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export default function PrivacySecurityModal({
  visible,
  onClose,
  onShowToast,
}: PrivacySecurityModalProps) {
  const [twoFactor, setTwoFactor] = useState(true);
  const [biometric, setBiometric] = useState(true);
  const [shareData, setShareData] = useState(false);

  // Password change state
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const handleUpdatePassword = () => {
    if (!currPassword || !newPassword || !confirmPassword) {
      onShowToast('Please fill in all password fields', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      onShowToast('New passwords do not match', 'warning');
      return;
    }
    if (newPassword.length < 6) {
      onShowToast('Password must be at least 6 characters', 'warning');
      return;
    }

    setCurrPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordForm(false);
    onShowToast('Password changed successfully!');
  };

  const handleDownloadData = () => {
    onShowToast('Personal data archive sent to your email!', 'info');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to permanently delete your EliteRide account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onClose();
            onShowToast('Account deletion request initiated', 'warning');
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Privacy & Security</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Security Preferences */}
          <Text style={styles.sectionTitle}>Security Settings</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Text style={styles.rowTitle}>Two-Factor Authentication (2FA)</Text>
                <Text style={styles.rowSub}>Receive SMS code upon login</Text>
              </View>
              <Switch
                value={twoFactor}
                onValueChange={(v) => {
                  setTwoFactor(v);
                  onShowToast(`2FA turned ${v ? 'ON' : 'OFF'}`);
                }}
                trackColor={{ false: Colors.outlineVariant, true: Colors.primary }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Text style={styles.rowTitle}>Biometric Lock (Face ID / Fingerprint)</Text>
                <Text style={styles.rowSub}>Require biometric verification to open app</Text>
              </View>
              <Switch
                value={biometric}
                onValueChange={(v) => {
                  setBiometric(v);
                  onShowToast(`Biometric lock turned ${v ? 'ON' : 'OFF'}`);
                }}
                trackColor={{ false: Colors.outlineVariant, true: Colors.primary }}
              />
            </View>
          </View>

          {/* Change Password */}
          <Text style={styles.sectionTitle}>Account Access</Text>
          <View style={styles.card}>
            {!showPasswordForm ? (
              <TouchableOpacity
                style={styles.actionRow}
                onPress={() => setShowPasswordForm(true)}
              >
                <Text style={styles.actionText}>🔑 Change Account Password</Text>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ padding: Spacing.md }}>
                <Text style={styles.formTitle}>Change Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Current Password"
                  secureTextEntry
                  value={currPassword}
                  onChangeText={setCurrPassword}
                  placeholderTextColor={Colors.outline}
                />
                <TextInput
                  style={styles.input}
                  placeholder="New Password"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholderTextColor={Colors.outline}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm New Password"
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholderTextColor={Colors.outline}
                />
                <View style={styles.btnRow}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setShowPasswordForm(false)}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.updateBtn}
                    onPress={handleUpdatePassword}
                  >
                    <Text style={styles.updateBtnText}>Update</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Data & Privacy */}
          <Text style={styles.sectionTitle}>Data & Analytics</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Text style={styles.rowTitle}>Anonymous Analytics Sharing</Text>
                <Text style={styles.rowSub}>Help improve ride dispatch algorithm</Text>
              </View>
              <Switch
                value={shareData}
                onValueChange={(v) => {
                  setShareData(v);
                  onShowToast(`Analytics sharing ${v ? 'enabled' : 'disabled'}`);
                }}
                trackColor={{ false: Colors.outlineVariant, true: Colors.primary }}
              />
            </View>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.actionRow} onPress={handleDownloadData}>
              <Text style={styles.actionText}>📥 Request Data Download Archive</Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Danger Zone */}
          <Text style={[styles.sectionTitle, { color: Colors.error }]}>Danger Zone</Text>
          <TouchableOpacity style={styles.deleteCard} onPress={handleDeleteAccount}>
            <Text style={styles.deleteText}>🗑️ Delete EliteRide Account</Text>
          </TouchableOpacity>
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
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold, color: Colors.onSurface,
    marginBottom: Spacing.sm, marginTop: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, borderWidth: 1,
    borderColor: Colors.outlineVariant + '40', overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  rowLeft: { flex: 1, marginRight: Spacing.md },
  rowTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.semiBold, color: Colors.onSurface,
  },
  rowSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant, marginTop: 2,
  },
  divider: { height: 1, backgroundColor: Colors.outlineVariant + '40' },
  actionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  actionText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    color: Colors.onSurface,
  },
  arrow: { fontSize: 20, color: Colors.outline },
  formTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  input: {
    backgroundColor: Colors.background, borderWidth: 1,
    borderColor: Colors.outlineVariant, borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurface, marginBottom: Spacing.sm,
  },
  btnRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  cancelBtn: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  cancelBtnText: { fontFamily: 'Inter_500Medium', color: Colors.onSurfaceVariant },
  updateBtn: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderRadius: BorderRadius.sm, backgroundColor: Colors.primary,
  },
  updateBtnText: { fontFamily: 'Inter_500Medium', color: Colors.onPrimary, fontWeight: FontWeight.bold },
  deleteCard: {
    backgroundColor: Colors.errorContainer, padding: Spacing.lg,
    borderRadius: BorderRadius.md, alignItems: 'center', borderWidth: 1,
    borderColor: Colors.error + '40', marginBottom: Spacing.xl,
  },
  deleteText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.bold, color: Colors.onErrorContainer,
  },
});
