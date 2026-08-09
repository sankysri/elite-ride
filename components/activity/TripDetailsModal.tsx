import React from 'react';
import {
  StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView,
} from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface TripItem {
  id: string;
  type: 'completed' | 'cancelled' | 'scheduled';
  icon: string;
  from: string;
  to: string;
  date: string;
  price: string;
  ride: string;
  driverName?: string;
  driverRating?: number;
  vehiclePlate?: string;
  distance?: string;
  duration?: string;
  paymentMethod?: string;
  baseFare?: string;
  taxes?: string;
  discount?: string;
}

interface Props {
  visible: boolean;
  trip: TripItem | null;
  onClose: () => void;
  onRebook: (trip: TripItem) => void;
  onDownloadReceipt: (tripId: string) => void;
  onHelp: (trip: TripItem) => void;
}

export default function TripDetailsModal({
  visible,
  trip,
  onClose,
  onRebook,
  onDownloadReceipt,
  onHelp,
}: Props) {
  if (!trip) return null;

  const isCancelled = trip.type === 'cancelled';
  const isScheduled = trip.type === 'scheduled';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.title}>Trip Receipt & Details</Text>
              <Text style={styles.subTitle}>ID: #{trip.id.padStart(6, '0')}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Status & Price Banner */}
            <View style={styles.banner}>
              <View style={styles.bannerLeft}>
                <View style={[
                  styles.statusBadge,
                  isCancelled && styles.statusBadgeCancelled,
                  isScheduled && styles.statusBadgeScheduled,
                ]}>
                  <Text style={[
                    styles.statusTxt,
                    isCancelled && styles.statusTxtCancelled,
                    isScheduled && styles.statusTxtScheduled,
                  ]}>
                    {isCancelled ? 'Cancelled' : isScheduled ? 'Upcoming' : 'Completed'}
                  </Text>
                </View>
                <Text style={styles.tripDate}>{trip.date}</Text>
              </View>
              <View style={styles.bannerRight}>
                <Text style={styles.priceLabel}>Total Fare</Text>
                <Text style={[styles.priceValue, isCancelled && styles.priceValueCancelled]}>
                  {trip.price}
                </Text>
              </View>
            </View>

            {/* Vehicle & Category Card */}
            <View style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.rideIconWrap}>
                  <Text style={{ fontSize: 24 }}>{trip.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rideName}>{trip.ride}</Text>
                  <Text style={styles.rideMeta}>
                    {trip.distance || '6.4 km'} • {trip.duration || '22 mins'}
                  </Text>
                </View>
                {trip.vehiclePlate && (
                  <View style={styles.plateBadge}>
                    <Text style={styles.plateTxt}>{trip.vehiclePlate}</Text>
                  </View>
                )}
              </View>

              {/* Driver info if available */}
              {trip.driverName && (
                <View style={styles.driverRow}>
                  <View style={styles.driverAvatar}>
                    <Text style={{ fontSize: 16 }}>👨‍✈️</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.driverName}>{trip.driverName}</Text>
                    <Text style={styles.driverSub}>Rated {trip.driverRating || 4.9} ⭐ • Top Driver</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Route Timeline Card */}
            <View style={styles.card}>
              <Text style={styles.sectionHeader}>Route Summary</Text>
              <View style={styles.routeBox}>
                <View style={styles.timelineCol}>
                  <View style={styles.greenDot} />
                  <View style={styles.dottedLine} />
                  <View style={styles.redSquare} />
                </View>
                <View style={styles.locationsCol}>
                  <View style={styles.locItem}>
                    <Text style={styles.locLabel}>PICKUP LOCATION</Text>
                    <Text style={styles.locValue}>{trip.from}</Text>
                  </View>
                  <View style={[styles.locItem, { marginTop: Spacing.lg }]}>
                    <Text style={styles.locLabel}>DROP-OFF LOCATION</Text>
                    <Text style={styles.locValue}>{trip.to}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Itemized Fare Breakdown */}
            <View style={styles.card}>
              <Text style={styles.sectionHeader}>Fare Breakdown</Text>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Base Fare & Distance</Text>
                <Text style={styles.fareValue}>{trip.baseFare || trip.price}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Tolls & Taxes (GST 5%)</Text>
                <Text style={styles.fareValue}>{trip.taxes || '₹12.50'}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Promo Discount</Text>
                <Text style={styles.discountValue}>{trip.discount || '-₹20.00'}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.fareRow}>
                <Text style={styles.totalLabel}>Paid via {trip.paymentMethod || 'EliteRide Wallet'}</Text>
                <Text style={styles.totalValue}>{trip.price}</Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionGrid}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => onDownloadReceipt(trip.id)}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 16 }}>🧾</Text>
                <Text style={styles.secondaryBtnTxt}>Receipt</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => onHelp(trip)}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 16 }}>💬</Text>
                <Text style={styles.secondaryBtnTxt}>Help / Support</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => {
                onClose();
                onRebook(trip);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryBtnTxt}>⚡ Re-book This Ride</Text>
            </TouchableOpacity>

            <View style={{ height: Spacing.xl }} />
          </ScrollView>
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
    maxHeight: '90%',
    paddingTop: Spacing.lg,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '30',
  },
  headerTitleWrap: { flex: 1 },
  title: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  subTitle: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center' },
  closeTxt: { fontSize: 14, color: Colors.onSurfaceVariant, fontWeight: FontWeight.bold },
  scroll: { padding: Spacing.xl },
  banner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  bannerLeft: { gap: 4 },
  statusBadge: {
    backgroundColor: Colors.successContainer,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  statusBadgeCancelled: { backgroundColor: Colors.errorContainer },
  statusBadgeScheduled: { backgroundColor: Colors.secondaryContainer },
  statusTxt: { fontFamily: 'Inter_500Medium', fontSize: 11, fontWeight: FontWeight.bold, color: Colors.success },
  statusTxtCancelled: { color: Colors.error },
  statusTxtScheduled: { color: Colors.secondary },
  tripDate: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  bannerRight: { alignItems: 'flex-end' },
  priceLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant },
  priceValue: { fontFamily: 'Inter_500Medium', fontSize: 24, fontWeight: FontWeight.bold, color: Colors.onSurface },
  priceValueCancelled: { textDecorationLine: 'line-through', color: Colors.outline },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  rideIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center' },
  rideName: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  rideMeta: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  plateBadge: { backgroundColor: Colors.primaryContainer, borderRadius: BorderRadius.xs, paddingHorizontal: 8, paddingVertical: 4 },
  plateTxt: { fontFamily: 'Inter_500Medium', fontSize: 11, fontWeight: FontWeight.bold, color: Colors.onPrimaryContainer, letterSpacing: 0.5 },
  driverRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    marginTop: Spacing.md, paddingTop: Spacing.md,
    borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30',
  },
  driverAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.secondaryContainer, alignItems: 'center', justifyContent: 'center' },
  driverName: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  driverSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant, marginTop: 1 },
  sectionHeader: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: Spacing.md },
  routeBox: { flexDirection: 'row', gap: Spacing.md },
  timelineCol: { alignItems: 'center', width: 16, paddingTop: 4 },
  greenDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.success },
  dottedLine: { width: 2, flex: 1, backgroundColor: Colors.outlineVariant, marginVertical: 4 },
  redSquare: { width: 10, height: 10, borderRadius: 2, backgroundColor: Colors.error },
  locationsCol: { flex: 1 },
  locItem: {},
  locLabel: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5 },
  locValue: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.medium, color: Colors.onSurface, marginTop: 2 },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  fareLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  fareValue: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  discountValue: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.success },
  divider: { height: 1, backgroundColor: Colors.outlineVariant + '40', marginVertical: Spacing.sm },
  totalLabel: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  totalValue: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.bold, color: Colors.primary },
  actionGrid: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md },
  secondaryBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md, paddingVertical: 12,
    borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  secondaryBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md, paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.md,
  },
  primaryBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onPrimary },
});
