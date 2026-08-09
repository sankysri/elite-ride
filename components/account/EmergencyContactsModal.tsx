import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, TextInput, Switch
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

interface EmergencyContactsModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const INITIAL_CONTACTS: EmergencyContact[] = [
  { id: 'ec1', name: 'Priya Sharma', phone: '+91 98765 00000', relationship: 'Sister' },
  { id: 'ec2', name: 'Amit Kumar', phone: '+91 98111 22233', relationship: 'Brother' },
];

export default function EmergencyContactsModal({
  visible,
  onClose,
  onShowToast,
}: EmergencyContactsModalProps) {
  const [contacts, setContacts] = useState<EmergencyContact[]>(INITIAL_CONTACTS);
  const [autoShare, setAutoShare] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');

  const handleAddContact = () => {
    if (!name.trim() || !phone.trim()) {
      onShowToast('Please enter contact name and phone number', 'warning');
      return;
    }

    const newContact: EmergencyContact = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      relationship,
    };

    setContacts((prev) => [...prev, newContact]);
    setName('');
    setPhone('');
    setShowForm(false);
    onShowToast(`Added ${newContact.name} as Emergency Contact!`);
  };

  const handleDelete = (id: string, contactName: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    onShowToast(`Removed ${contactName} from Emergency Contacts`, 'info');
  };

  const handleTestSOS = () => {
    onShowToast('🚨 Test SOS alert triggered! Location sent to emergency contacts.', 'warning');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Emergency Contacts</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Test SOS Button */}
          <TouchableOpacity style={styles.sosCard} onPress={handleTestSOS} activeOpacity={0.8}>
            <Text style={{ fontSize: 32, marginBottom: Spacing.xs }}>🚨</Text>
            <Text style={styles.sosTitle}>Test Emergency SOS Dispatch</Text>
            <Text style={styles.sosSub}>Tap to simulate sending live GPS coordinates and driver info to your contacts.</Text>
          </TouchableOpacity>

          {/* Settings Toggle */}
          <View style={styles.toggleCard}>
            <View style={{ flex: 1, marginRight: Spacing.md }}>
              <Text style={styles.toggleTitle}>Auto-share Late Night Trips</Text>
              <Text style={styles.toggleSub}>Automatically share live trip tracking between 10 PM and 6 AM</Text>
            </View>
            <Switch
              value={autoShare}
              onValueChange={(v) => {
                setAutoShare(v);
                onShowToast(`Late night trip auto-share turned ${v ? 'ON' : 'OFF'}`);
              }}
              trackColor={{ false: Colors.outlineVariant, true: Colors.primary }}
            />
          </View>

          {/* List of Contacts */}
          <Text style={styles.sectionTitle}>Saved SOS Contacts ({contacts.length})</Text>

          {contacts.map((c) => (
            <View key={c.id} style={styles.contactCard}>
              <View style={styles.contactIcon}>
                <Text style={{ fontSize: 20 }}>👤</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactName}>{c.name} <Text style={styles.relationshipTag}>({c.relationship})</Text></Text>
                <Text style={styles.contactPhone}>{c.phone}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDelete(c.id, c.name)}>
                <Text style={{ fontSize: 18 }}>🗑️</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Add New Contact */}
          {!showForm ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setShowForm(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.addBtnText}>+ Add Emergency Contact</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Add New Contact</Text>

              <Text style={styles.label}>Relationship</Text>
              <View style={styles.relRow}>
                {['Family', 'Spouse', 'Friend', 'Work'].map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.relChip, relationship === r && styles.relChipSelected]}
                    onPress={() => setRelationship(r)}
                  >
                    <Text style={[styles.relText, relationship === r && styles.relTextSelected]}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Contact Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Full Name"
                placeholderTextColor={Colors.outline}
              />

              <Text style={styles.label}>Mobile Phone Number</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="+91 98765 00000"
                keyboardType="phone-pad"
                placeholderTextColor={Colors.outline}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowForm(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={handleAddContact}
                >
                  <Text style={styles.saveText}>Save Contact</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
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
  sosCard: {
    alignItems: 'center', backgroundColor: Colors.errorContainer,
    padding: Spacing.xl, borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.error + '40',
    ...Shadow.sm,
  },
  sosTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onErrorContainer,
  },
  sosSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.onErrorContainer + 'CC', textAlign: 'center', marginTop: 4,
  },
  toggleCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLowest, padding: Spacing.lg,
    borderRadius: BorderRadius.md, marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  toggleTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  toggleSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  contactCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest, padding: Spacing.lg,
    borderRadius: BorderRadius.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  contactIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  contactName: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  relationshipTag: { fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, fontWeight: FontWeight.regular },
  contactPhone: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  addBtn: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1.5, borderColor: Colors.accent, borderStyle: 'dashed',
    borderRadius: BorderRadius.md, paddingVertical: 14,
    alignItems: 'center', marginTop: Spacing.md,
  },
  addBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.bold, color: Colors.accent,
  },
  formCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    marginTop: Spacing.md, ...Shadow.sm,
  },
  formTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  label: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurface, marginBottom: 4, marginTop: Spacing.sm },
  relRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  relChip: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.outlineVariant },
  relChipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  relText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  relTextSelected: { color: Colors.onPrimary },
  input: {
    backgroundColor: Colors.background, borderWidth: 1,
    borderColor: Colors.outlineVariant, borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurface, marginBottom: Spacing.sm,
  },
  btnRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  cancelBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center',
    borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  cancelText: { fontFamily: 'Inter_500Medium', color: Colors.onSurfaceVariant },
  saveBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center',
    borderRadius: BorderRadius.sm, backgroundColor: Colors.primary,
  },
  saveText: { fontFamily: 'Inter_500Medium', color: Colors.onPrimary, fontWeight: FontWeight.bold },
});
