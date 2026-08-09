import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface EditAvatarModalProps {
  visible: boolean;
  onClose: () => void;
  currentAvatar: string;
  onSaveAvatar: (newAvatar: string, newBgColor: string) => void;
}

const AVATAR_OPTIONS = [
  { id: '1', emoji: '👤', label: 'Classic Executive' },
  { id: '2', emoji: '🧔🏻‍♂️', label: 'Gentleman' },
  { id: '3', emoji: '👩🏻‍💼', label: 'Business Leader' },
  { id: '4', emoji: '🏎️', label: 'Elite Speedster' },
  { id: '5', emoji: '🦁', label: 'VIP Ambassador' },
  { id: '6', emoji: '🎩', label: 'Luxury Traveler' },
  { id: '7', emoji: '⚡', label: 'Express Passenger' },
  { id: '8', emoji: '🌟', label: 'Gold Star' },
  { id: '9', emoji: '🕶️', label: 'Sleek Rider' },
  { id: '10', emoji: '🚀', label: 'Cosmic Traveler' },
];

const COLOR_OPTIONS = [
  '#f6f3f5', '#eef1fe', '#dcfce7', '#fef3c7', '#fcdeb5', '#fce7f3', '#e0f2fe'
];

export default function EditAvatarModal({
  visible,
  onClose,
  currentAvatar,
  onSaveAvatar,
}: EditAvatarModalProps) {
  const [selectedEmoji, setSelectedEmoji] = useState(currentAvatar || '👤');
  const [selectedBg, setSelectedBg] = useState('#f6f3f5');

  const handleSave = () => {
    onSaveAvatar(selectedEmoji, selectedBg);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Edit Profile Avatar</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Preview */}
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>AVATAR PREVIEW</Text>
            <View style={[styles.avatarPreview, { backgroundColor: selectedBg }]}>
              <Text style={{ fontSize: 56 }}>{selectedEmoji}</Text>
            </View>
            <Text style={styles.previewSub}>Choose your preferred avatar icon & background color below</Text>
          </View>

          {/* Emojis selection */}
          <Text style={styles.sectionTitle}>Select Avatar Icon</Text>
          <View style={styles.grid}>
            {AVATAR_OPTIONS.map((item) => {
              const isSelected = selectedEmoji === item.emoji;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.avatarItem, isSelected && styles.avatarItemSelected]}
                  onPress={() => setSelectedEmoji(item.emoji)}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 32 }}>{item.emoji}</Text>
                  <Text style={styles.avatarLabel} numberOfLines={1}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Color theme selection */}
          <Text style={styles.sectionTitle}>Select Background Color</Text>
          <View style={styles.colorRow}>
            {COLOR_OPTIONS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorDot,
                  { backgroundColor: color },
                  selectedBg === color && styles.colorDotSelected,
                ]}
                onPress={() => setSelectedBg(color)}
                activeOpacity={0.8}
              />
            ))}
          </View>

          {/* Save Action */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
            <Text style={styles.saveBtnText}>Save Profile Avatar</Text>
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
  previewCard: {
    alignItems: 'center', backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.xl, borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl, borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  previewLabel: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm,
    fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant,
    letterSpacing: 1, marginBottom: Spacing.md,
  },
  avatarPreview: {
    width: 104, height: 104, borderRadius: 52,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: Colors.outlineVariant,
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  previewSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant, textAlign: 'center',
  },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.semiBold, color: Colors.onSurface,
    marginBottom: Spacing.md,
  },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  avatarItem: {
    width: '30%', backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.md, borderRadius: BorderRadius.md,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.outlineVariant + '40',
  },
  avatarItemSelected: {
    borderColor: Colors.accent, backgroundColor: Colors.accentLight,
  },
  avatarLabel: {
    fontFamily: 'Inter_400Regular', fontSize: 10,
    color: Colors.onSurfaceVariant, marginTop: 4, textAlign: 'center',
  },
  colorRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: Spacing.xxl, paddingHorizontal: Spacing.sm,
  },
  colorDot: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 2, borderColor: Colors.outlineVariant + '60',
  },
  colorDotSelected: {
    borderColor: Colors.accent, borderWidth: 3, transform: [{ scale: 1.15 }],
  },
  saveBtn: {
    backgroundColor: Colors.primary, paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md, alignItems: 'center', ...Shadow.sm,
  },
  saveBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onPrimary,
  },
});
