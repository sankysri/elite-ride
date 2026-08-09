import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface ProfileData {
  name: string;
  phone: string;
  email: string;
  gender: string;
  dob: string;
  emergencyContact: string;
}

interface PersonalDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  profileData: ProfileData;
  onSaveProfile: (newData: ProfileData) => void;
}

const GENDER_OPTIONS = ['Male', 'Female', 'Non-Binary', 'Prefer not to say'];

export default function PersonalDetailsModal({
  visible,
  onClose,
  profileData,
  onSaveProfile,
}: PersonalDetailsModalProps) {
  const [form, setForm] = useState<ProfileData>(profileData);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleChange = (key: keyof ProfileData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleSave = () => {
    const newErrors: { [key: string]: string } = {};
    if (!form.name.trim()) newErrors.name = 'Full name is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!form.email.trim() || !form.email.includes('@')) newErrors.email = 'Valid email is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSaveProfile(form);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Personal Details</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Full Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, errors.name ? styles.inputError : null]}
              value={form.name}
              onChangeText={(v) => handleChange('name', v)}
              placeholder="Enter your full name"
              placeholderTextColor={Colors.outline}
            />
            {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
          </View>

          {/* Phone Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, errors.phone ? styles.inputError : null]}
              value={form.phone}
              onChangeText={(v) => handleChange('phone', v)}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              placeholderTextColor={Colors.outline}
            />
            {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
          </View>

          {/* Email Address */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={[styles.input, errors.email ? styles.inputError : null]}
              value={form.email}
              onChangeText={(v) => handleChange('email', v)}
              placeholder="saurabh@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={Colors.outline}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          {/* Gender selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.genderRow}>
              {GENDER_OPTIONS.map((g) => {
                const isSelected = form.gender === g;
                return (
                  <TouchableOpacity
                    key={g}
                    style={[styles.genderChip, isSelected && styles.genderChipSelected]}
                    onPress={() => handleChange('gender', g)}
                  >
                    <Text style={[styles.genderText, isSelected && styles.genderTextSelected]}>{g}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Date of Birth */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              value={form.dob}
              onChangeText={(v) => handleChange('dob', v)}
              placeholder="DD / MM / YYYY"
              placeholderTextColor={Colors.outline}
            />
          </View>

          {/* Emergency Contact */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Emergency Contact Phone</Text>
            <TextInput
              style={styles.input}
              value={form.emergencyContact}
              onChangeText={(v) => handleChange('emergencyContact', v)}
              placeholder="+91 98123 45678"
              keyboardType="phone-pad"
              placeholderTextColor={Colors.outline}
            />
            <Text style={styles.helperText}>This number will be contacted during SOS emergency alerts.</Text>
          </View>

          {/* Save Button */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
            <Text style={styles.saveBtnText}>Save Personal Details</Text>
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
  inputGroup: { marginBottom: Spacing.lg },
  label: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.semiBold, color: Colors.onSurface,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg,
    paddingVertical: 14, fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd, color: Colors.onSurface,
  },
  inputError: { borderColor: Colors.error },
  errorText: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.error, marginTop: 4,
  },
  helperText: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant, marginTop: 6,
  },
  genderRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: 4 },
  genderChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    borderRadius: BorderRadius.full, borderWidth: 1,
    borderColor: Colors.outlineVariant, backgroundColor: Colors.surfaceContainerLowest,
  },
  genderChipSelected: {
    backgroundColor: Colors.primary, borderColor: Colors.primary,
  },
  genderText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  genderTextSelected: { color: Colors.onPrimary },
  saveBtn: {
    backgroundColor: Colors.primary, paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md, alignItems: 'center',
    marginTop: Spacing.md, ...Shadow.sm,
  },
  saveBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onPrimary,
  },
});
