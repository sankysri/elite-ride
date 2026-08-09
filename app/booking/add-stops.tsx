import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, FlatList, StatusBar } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export default function AddStopsScreen() {
  const insets = useSafeAreaInsets();
  const [stops, setStops] = useState<string[]>(['Tower 3, Nirala Estate, Greater Noida', 'Stop 1', '']);

  const updateStop = (text: string, index: number) => {
    const updated = [...stops];
    updated[index] = text;
    setStops(updated);
  };

  const addStopField = () => {
    if (stops.length < 5) {
      setStops([...stops, '']);
    }
  };

  const removeStop = (index: number) => {
    if (stops.length > 2) {
      setStops(stops.filter((_, i) => i !== index));
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} activeOpacity={0.7}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Extra Stops</Text>
      </View>

      {/* Stop inputs */}
      <View style={styles.stopsBlock}>
        {stops.map((stop, idx) => (
          <View key={idx} style={styles.stopRow}>
            <View style={styles.stopBadge}>
              <Text style={styles.stopBadgeText}>{idx === 0 ? 'A' : idx === stops.length - 1 ? 'B' : `${idx + 1}`}</Text>
            </View>
            <TextInput
              style={styles.stopInput}
              value={stop}
              onChangeText={(text) => updateStop(text, idx)}
              placeholder={idx === 0 ? 'Pickup Location' : idx === stops.length - 1 ? 'Final Destination' : 'Add Stop'}
              placeholderTextColor={Colors.outlineVariant}
            />
            {stops.length > 2 && idx > 0 && idx < stops.length - 1 && (
              <TouchableOpacity onPress={() => removeStop(idx)} activeOpacity={0.7}>
                <Text style={styles.removeIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>

      {stops.length < 5 && (
        <TouchableOpacity style={styles.addBtn} onPress={addStopField} activeOpacity={0.8}>
          <Text style={styles.addIcon}>＋</Text>
          <Text style={styles.addText}>Add Another Stop</Text>
        </TouchableOpacity>
      )}

      {/* Done button */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom + Spacing.sm, Spacing.lg) }]}>
        <TouchableOpacity
          style={styles.doneBtn}
          onPress={() => router.push({ pathname: '/booking/ride-select', params: { destination: stops[stops.length - 1] || 'Multi-stop Route' } })}
          activeOpacity={0.85}
        >
          <Text style={styles.doneText}>Apply Stops</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '40',
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
  },
  closeIcon: { fontSize: 14, color: Colors.onSurfaceVariant },
  headerTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleLg, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  stopsBlock: { padding: Spacing.lg, gap: Spacing.md },
  stopRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant,
    paddingHorizontal: Spacing.md, paddingVertical: 4,
  },
  stopBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center', justifyContent: 'center',
  },
  stopBadgeText: { fontFamily: 'Inter_500Medium', fontSize: 12, fontWeight: FontWeight.bold, color: Colors.onPrimaryContainer },
  stopInput: { flex: 1, paddingVertical: 12, fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyLg, color: Colors.onSurface },
  removeIcon: { fontSize: 16, color: Colors.outlineVariant, padding: 4 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  addIcon: { fontSize: 18, color: Colors.primary },
  addText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.primary },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: Spacing.lg, backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '40' },
  doneBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.full, paddingVertical: 14, alignItems: 'center' },
  doneText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.semiBold, color: Colors.onPrimary },
});
