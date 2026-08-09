import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface AddressItem {
  id: string;
  label: string; // 'Home' | 'Work' | 'Gym' | 'Other'
  icon: string;
  address: string;
  details?: string;
}

interface SavedAddressesModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const INITIAL_ADDRESSES: AddressItem[] = [
  { id: '1', label: 'Home', icon: '🏠', address: '102 Cyber City, Phase 2', details: 'DLF Cyber City, Gurgaon, HR 122002' },
  { id: '2', label: 'Work', icon: '💼', address: 'Building 8C, Horizon Center', details: 'Golf Course Road, Gurgaon, HR 122003' },
  { id: '3', label: 'Gym', icon: '🏋️', address: 'Fitness First, Sector 29', details: 'Near HUDA City Centre, Gurgaon, HR 122001' },
];

export default function SavedAddressesModal({
  visible,
  onClose,
  onShowToast,
}: SavedAddressesModalProps) {
  const [addresses, setAddresses] = useState<AddressItem[]>(INITIAL_ADDRESSES);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newAddress, setNewAddress] = useState('');
  const [newDetails, setNewDetails] = useState('');

  const getIconForLabel = (lbl: string) => {
    switch (lbl) {
      case 'Home': return '🏠';
      case 'Work': return '💼';
      case 'Gym': return '🏋️';
      default: return '📍';
    }
  };

  const handleAddAddress = () => {
    if (!newAddress.trim()) {
      onShowToast('Please enter an address location', 'warning');
      return;
    }

    const newItem: AddressItem = {
      id: Date.now().toString(),
      label: newLabel,
      icon: getIconForLabel(newLabel),
      address: newAddress.trim(),
      details: newDetails.trim() || undefined,
    };

    setAddresses((prev) => [...prev, newItem]);
    setNewAddress('');
    setNewDetails('');
    setShowAddForm(false);
    onShowToast(`Saved ${newLabel} address!`);
  };

  const handleDelete = (id: string, label: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    onShowToast(`Removed ${label} address`, 'info');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Saved Addresses</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Address List */}
          {addresses.map((item) => (
            <View key={item.id} style={styles.addressCard}>
              <View style={styles.cardHeader}>
                <View style={styles.iconCircle}>
                  <Text style={{ fontSize: 22 }}>{item.icon}</Text>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.addressLabel}>{item.label}</Text>
                  <Text style={styles.addressTitle}>{item.address}</Text>
                  {item.details ? <Text style={styles.addressSub}>{item.details}</Text> : null}
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(item.id, item.label)}
                >
                  <Text style={styles.deleteBtnText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Add New Address Toggle / Form */}
          {!showAddForm ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setShowAddForm(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.addBtnText}>+ Add New Address</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Add New Saved Location</Text>

              {/* Tag Selector */}
              <Text style={styles.label}>Tag / Category</Text>
              <View style={styles.tagRow}>
                {['Home', 'Work', 'Gym', 'Other'].map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    style={[styles.tagChip, newLabel === tag && styles.tagChipSelected]}
                    onPress={() => setNewLabel(tag)}
                  >
                    <Text style={[styles.tagText, newLabel === tag && styles.tagTextSelected]}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Building / Street Name</Text>
              <TextInput
                style={styles.input}
                value={newAddress}
                onChangeText={setNewAddress}
                placeholder="e.g. 404 Cyber Hub, Tower B"
                placeholderTextColor={Colors.outline}
              />

              <Text style={styles.label}>Area / City Details (Optional)</Text>
              <TextInput
                style={styles.input}
                value={newDetails}
                onChangeText={setNewDetails}
                placeholder="e.g. Sector 24, Gurgaon, HR"
                placeholderTextColor={Colors.outline}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowAddForm(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={handleAddAddress}
                >
                  <Text style={styles.saveText}>Save Address</Text>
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
  addressCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.lg,
    marginBottom: Spacing.md, borderWidth: 1,
    borderColor: Colors.outlineVariant + '40', ...Shadow.sm,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  iconCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.md,
  },
  cardBody: { flex: 1 },
  addressLabel: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd,
    fontWeight: FontWeight.bold, color: Colors.accent, textTransform: 'uppercase',
  },
  addressTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginTop: 2,
  },
  addressSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant, marginTop: 2,
  },
  deleteBtn: { padding: Spacing.xs },
  deleteBtnText: { fontSize: 18 },
  addBtn: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1.5, borderColor: Colors.accent, borderStyle: 'dashed',
    borderRadius: BorderRadius.md, paddingVertical: 16,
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
  label: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd,
    color: Colors.onSurface, marginBottom: 4, marginTop: Spacing.sm,
  },
  tagRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  tagChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  tagChipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tagText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  tagTextSelected: { color: Colors.onPrimary },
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
