import React, { useState } from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface FilterOptions {
  dateRange: 'all' | 'week' | 'month' | 'quarter';
  rideType: 'all' | 'sedan' | 'suv' | 'auto' | 'mini';
  sortBy: 'newest' | 'oldest' | 'price_high' | 'price_low';
}

interface Props {
  visible: boolean;
  currentFilter: FilterOptions;
  onClose: () => void;
  onApply: (filter: FilterOptions) => void;
  onReset: () => void;
}

const DATE_RANGES = [
  { id: 'all', label: 'All Time' },
  { id: 'week', label: 'Past 7 Days' },
  { id: 'month', label: 'This Month' },
  { id: 'quarter', label: 'Past 3 Months' },
];

const RIDE_TYPES = [
  { id: 'all', label: 'All Vehicles' },
  { id: 'sedan', label: 'Prime Sedan' },
  { id: 'suv', label: 'Prime SUV' },
  { id: 'mini', label: 'Mini' },
  { id: 'auto', label: 'Auto' },
];

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest First' },
  { id: 'oldest', label: 'Oldest First' },
  { id: 'price_high', label: 'Highest Amount' },
  { id: 'price_low', label: 'Lowest Amount' },
];

export default function ActivityFilterModal({
  visible,
  currentFilter,
  onClose,
  onApply,
  onReset,
}: Props) {
  const [filter, setFilter] = useState<FilterOptions>(currentFilter);

  const handleApply = () => {
    onApply(filter);
    onClose();
  };

  const handleReset = () => {
    const defaultFilter: FilterOptions = { dateRange: 'all', rideType: 'all', sortBy: 'newest' };
    setFilter(defaultFilter);
    onReset();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Filter & Sort Trips</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Date Range Section */}
            <Text style={styles.sectionHeader}>Timeframe</Text>
            <View style={styles.chipGrid}>
              {DATE_RANGES.map((item) => {
                const active = filter.dateRange === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setFilter((prev) => ({ ...prev, dateRange: item.id as any }))}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Ride Type Section */}
            <Text style={styles.sectionHeader}>Vehicle Type</Text>
            <View style={styles.chipGrid}>
              {RIDE_TYPES.map((item) => {
                const active = filter.rideType === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setFilter((prev) => ({ ...prev, rideType: item.id as any }))}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Sort Options */}
            <Text style={styles.sectionHeader}>Sort Order</Text>
            <View style={styles.chipGrid}>
              {SORT_OPTIONS.map((item) => {
                const active = filter.sortBy === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setFilter((prev) => ({ ...prev, sortBy: item.id as any }))}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Footer Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset} activeOpacity={0.8}>
              <Text style={styles.resetTxt}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={handleApply} activeOpacity={0.8}>
              <Text style={styles.applyTxt}>Apply Filters</Text>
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
    maxHeight: '80%',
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
  sectionHeader: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd,
    fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginTop: Spacing.sm, marginBottom: Spacing.md,
  },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  chipTxtActive: { color: Colors.onPrimary, fontWeight: FontWeight.bold },
  footer: {
    flexDirection: 'row', gap: Spacing.md, padding: Spacing.xl,
    borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30',
    backgroundColor: Colors.surfaceContainerLowest,
  },
  resetBtn: {
    flex: 1, paddingVertical: 14, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.outlineVariant,
    alignItems: 'center', justifyContent: 'center',
  },
  resetTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurfaceVariant },
  applyBtn: {
    flex: 2, paddingVertical: 14, borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  applyTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
