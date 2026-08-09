import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView, StatusBar, TextInput, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import ToastNotification from '../../components/account/ToastNotification';
import TripDetailsModal, { TripItem } from '../../components/activity/TripDetailsModal';
import ActivityFilterModal, { FilterOptions } from '../../components/activity/ActivityFilterModal';

const INITIAL_HISTORY: TripItem[] = [
  {
    id: '89401',
    type: 'completed',
    icon: '🚘',
    from: '42 Maple Drive, Downtown',
    to: 'JFK International Airport (Terminal 4)',
    date: 'Today, 2:30 PM',
    price: '₹149',
    ride: 'Prime Sedan',
    driverName: 'Rajesh Kumar',
    driverRating: 4.9,
    vehiclePlate: 'NY-482-EL',
    distance: '14.2 km',
    duration: '28 mins',
    paymentMethod: 'EliteRide Wallet',
    baseFare: '₹120.00',
    taxes: '₹14.50',
    discount: '-₹15.00',
  },
  {
    id: '89388',
    type: 'completed',
    icon: '🚕',
    from: 'Central Park South',
    to: 'Times Square Hotel & Suites',
    date: 'Yesterday, 8:15 AM',
    price: '₹89',
    ride: 'Mini',
    driverName: 'Amit Shah',
    driverRating: 4.8,
    vehiclePlate: 'NY-109-MK',
    distance: '5.8 km',
    duration: '15 mins',
    paymentMethod: 'HDFC Credit Card',
    baseFare: '₹75.00',
    taxes: '₹14.00',
    discount: '₹0.00',
  },
  {
    id: '89342',
    type: 'scheduled',
    icon: '🚘',
    from: 'Grand Central Terminal',
    to: 'Hudson Yards Tech Plaza',
    date: 'Tomorrow, 9:00 AM',
    price: '₹185',
    ride: 'Prime Sedan',
    driverName: 'Assigned Soon',
    driverRating: 5.0,
    vehiclePlate: 'SCHEDULED',
    distance: '8.1 km',
    duration: '20 mins',
    paymentMethod: 'EliteRide Wallet',
    baseFare: '₹160.00',
    taxes: '₹25.00',
    discount: '₹0.00',
  },
  {
    id: '89290',
    type: 'cancelled',
    icon: '🚙',
    from: 'Brooklyn Bridge Park',
    to: 'Manhattan Financial District',
    date: 'Jul 12, 6:00 PM',
    price: '₹0',
    ride: 'Prime SUV',
    driverName: 'Vikram Singh',
    driverRating: 4.7,
    vehiclePlate: 'NY-883-AB',
    distance: '7.0 km',
    duration: '0 mins',
    paymentMethod: 'None',
    baseFare: '₹0.00',
    taxes: '₹0.00',
    discount: '₹0.00',
  },
  {
    id: '89210',
    type: 'completed',
    icon: '🚙',
    from: 'Penn Station Avenue',
    to: 'City Medical Center Center',
    date: 'Jul 10, 11:30 AM',
    price: '₹229',
    ride: 'Prime SUV',
    driverName: 'Sanjay Dutt',
    driverRating: 4.95,
    vehiclePlate: 'NY-332-ZZ',
    distance: '18.4 km',
    duration: '38 mins',
    paymentMethod: 'EliteRide Wallet',
    baseFare: '₹200.00',
    taxes: '₹29.00',
    discount: '₹0.00',
  },
  {
    id: '89104',
    type: 'completed',
    icon: '🛺',
    from: 'Downtown City Mall',
    to: 'Queens Tech Hub Park',
    date: 'Jul 8, 3:45 PM',
    price: '₹64',
    ride: 'Auto',
    driverName: 'Ramesh Babu',
    driverRating: 4.85,
    vehiclePlate: 'NY-441-AU',
    distance: '4.2 km',
    duration: '12 mins',
    paymentMethod: 'PhonePe UPI',
    baseFare: '₹50.00',
    taxes: '₹14.00',
    discount: '₹0.00',
  },
];

export default function ActivityScreen() {
  const [history, setHistory] = useState<TripItem[]>(INITIAL_HISTORY);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'completed' | 'cancelled' | 'scheduled'>('all');
  
  // Modals state
  const [selectedTrip, setSelectedTrip] = useState<TripItem | null>(null);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    dateRange: 'all',
    rideType: 'all',
    sortBy: 'newest',
  });

  // Toast State
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
  };

  // Filtered & Searched trips calculation
  const filteredTrips = history.filter((trip) => {
    // 1. Tab filter
    if (activeTab === 'completed' && trip.type !== 'completed') return false;
    if (activeTab === 'cancelled' && trip.type !== 'cancelled') return false;
    if (activeTab === 'scheduled' && trip.type !== 'scheduled') return false;

    // 2. Vehicle type filter
    if (filterOptions.rideType !== 'all') {
      const rideLower = trip.ride.toLowerCase();
      if (!rideLower.includes(filterOptions.rideType)) return false;
    }

    // 3. Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchFrom = trip.from.toLowerCase().includes(q);
      const matchTo = trip.to.toLowerCase().includes(q);
      const matchRide = trip.ride.toLowerCase().includes(q);
      const matchDate = trip.date.toLowerCase().includes(q);
      if (!matchFrom && !matchTo && !matchRide && !matchDate) return false;
    }

    return true;
  });

  // Handle rebook action
  const handleRebook = (trip: TripItem) => {
    showToast(`Preparing ride booking from ${trip.from.split(',')[0]}...`);
    setTimeout(() => {
      router.push('/(tabs)');
    }, 600);
  };

  // Handle receipt download
  const handleDownloadReceipt = (tripId: string) => {
    showToast(`Downloading PDF Receipt for Trip #${tripId}...`, 'info');
  };

  // Handle support trigger
  const handleSupport = (trip: TripItem) => {
    setSelectedTrip(null);
    showToast(`Opening Support Ticket for Trip #${trip.id}...`, 'info');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Floating Toast */}
      <ToastNotification
        message={toast?.message || null}
        type={toast?.type}
        onHide={() => setToast(null)}
      />

      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Your Activity</Text>
          <Text style={styles.headerSub}>Track past rides, receipts & upcoming trips</Text>
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, filterOptions.rideType !== 'all' && styles.filterBtnActive]}
          onPress={() => setIsFilterModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.filterIcon}>⚡</Text>
          <Text style={[styles.filterText, filterOptions.rideType !== 'all' && styles.filterTextActive]}>
            Filter
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by location, vehicle, or date..."
          placeholderTextColor={Colors.onSurfaceVariant + '99'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={10}>
            <Text style={styles.clearTxt}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Stats Summary Card Bar */}
      <View style={styles.statsBar}>
        {[
          ['48', 'Total Rides', '🚘'],
          ['₹4,892', 'Total Spent', '💳'],
          ['4.9 ⭐', 'Avg Rating', '🏆'],
          ['₹320', 'Saved', '🎁'],
        ].map(([val, label, icon]) => (
          <View key={label} style={styles.statItem}>
            <Text style={{ fontSize: 16 }}>{icon}</Text>
            <Text style={styles.statVal}>{val}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Category Filter Tabs */}
      <View style={styles.tabContainer}>
        {[
          { id: 'all', label: 'All Trips' },
          { id: 'completed', label: 'Completed' },
          { id: 'scheduled', label: 'Upcoming' },
          { id: 'cancelled', label: 'Cancelled' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabPill, active && styles.tabPillActive]}
              onPress={() => setActiveTab(tab.id as any)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabPillTxt, active && styles.tabPillTxtActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Trip List ScrollView */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>
            {activeTab.toUpperCase()} TRIPS ({filteredTrips.length})
          </Text>
        </View>

        {filteredTrips.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={{ fontSize: 44, marginBottom: Spacing.sm }}>🔍</Text>
            <Text style={styles.emptyTitle}>No trips found</Text>
            <Text style={styles.emptySub}>Try adjusting your search query or reset your filters.</Text>
            <TouchableOpacity
              style={styles.emptyResetBtn}
              onPress={() => {
                setSearchQuery('');
                setActiveTab('all');
                setFilterOptions({ dateRange: 'all', rideType: 'all', sortBy: 'newest' });
              }}
            >
              <Text style={styles.emptyResetTxt}>Reset All Filters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredTrips.map((trip) => {
            const isCancelled = trip.type === 'cancelled';
            const isScheduled = trip.type === 'scheduled';

            return (
              <TouchableOpacity
                key={trip.id}
                style={styles.tripCard}
                onPress={() => setSelectedTrip(trip)}
                activeOpacity={0.8}
              >
                {/* Top bar with vehicle icon and status badge */}
                <View style={styles.cardHeader}>
                  <View style={styles.vehicleRow}>
                    <View style={[styles.tripIconWrap, isCancelled && styles.tripIconCancelled, isScheduled && styles.tripIconScheduled]}>
                      <Text style={{ fontSize: 20 }}>{trip.icon}</Text>
                    </View>
                    <View>
                      <Text style={styles.rideTitle}>{trip.ride}</Text>
                      <Text style={styles.tripMeta}>{trip.date}</Text>
                    </View>
                  </View>

                  <View style={styles.priceCol}>
                    <Text style={[styles.tripPrice, isCancelled && styles.tripPriceCancelled]}>{trip.price}</Text>
                    <View style={[
                      styles.statusPill,
                      isCancelled && styles.statusPillCancelled,
                      isScheduled && styles.statusPillScheduled,
                    ]}>
                      <Text style={[
                        styles.statusPillTxt,
                        isCancelled && styles.statusPillTxtCancelled,
                        isScheduled && styles.statusPillTxtScheduled,
                      ]}>
                        {isCancelled ? 'Cancelled' : isScheduled ? 'Scheduled' : 'Done'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Route visualization */}
                <View style={styles.routeContainer}>
                  <View style={styles.routeDotRow}>
                    <View style={styles.dotStart} />
                    <View style={styles.routeLine} />
                    <View style={styles.dotEnd} />
                  </View>
                  <View style={styles.routeDetails}>
                    <Text style={styles.routeTxt} numberOfLines={1}>{trip.from}</Text>
                    <Text style={styles.routeTxt} numberOfLines={1}>{trip.to}</Text>
                  </View>
                </View>

                {/* Action footer inside card */}
                <View style={styles.cardFooter}>
                  <Text style={styles.driverMeta}>
                    {trip.driverName ? `👨‍✈️ ${trip.driverName}` : 'Elite Driver'}
                  </Text>
                  <View style={styles.cardActionRow}>
                    <TouchableOpacity
                      style={styles.detailsBtn}
                      onPress={() => setSelectedTrip(trip)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.detailsBtnTxt}>Details ›</Text>
                    </TouchableOpacity>
                    {!isCancelled && (
                      <TouchableOpacity
                        style={styles.rebookBtn}
                        onPress={() => handleRebook(trip)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.rebookBtnTxt}>⚡ Re-book</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* --- MODALS --- */}
      <TripDetailsModal
        visible={!!selectedTrip}
        trip={selectedTrip}
        onClose={() => setSelectedTrip(null)}
        onRebook={handleRebook}
        onDownloadReceipt={handleDownloadReceipt}
        onHelp={handleSupport}
      />

      <ActivityFilterModal
        visible={isFilterModalVisible}
        currentFilter={filterOptions}
        onClose={() => setIsFilterModalVisible(false)}
        onApply={(opts) => {
          setFilterOptions(opts);
          showToast('Filter options applied');
        }}
        onReset={() => {
          setFilterOptions({ dateRange: 'all', rideType: 'all', sortBy: 'newest' });
          showToast('Filters reset to default');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  headerTitle: { fontFamily: 'Inter_500Medium', fontSize: 24, fontWeight: FontWeight.bold, color: Colors.onSurface },
  headerSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  filterBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  filterBtnActive: { backgroundColor: Colors.primaryContainer, borderColor: Colors.primary },
  filterIcon: { fontSize: 14 },
  filterText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  filterTextActive: { color: Colors.onPrimaryContainer, fontWeight: FontWeight.bold },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surfaceContainerLowest,
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.outlineVariant + '50',
    ...Shadow.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurface, padding: 0 },
  clearTxt: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.onSurfaceVariant },
  statsBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    padding: Spacing.md, borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1, borderColor: Colors.outlineVariant + '30',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statVal: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.bold, color: Colors.onSurface, marginTop: 2 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.onSurfaceVariant, marginTop: 1 },
  tabContainer: {
    flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  tabPill: {
    flex: 1, paddingVertical: 8, borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceContainerLow, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.outlineVariant + '30',
  },
  tabPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabPillTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  tabPillTxtActive: { color: Colors.onPrimary, fontWeight: FontWeight.bold },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingBottom: 110 },
  sectionHeaderRow: { marginBottom: Spacing.sm },
  sectionLabel: {
    fontFamily: 'Inter_500Medium', fontSize: 11,
    fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant,
    letterSpacing: 0.5,
  },
  emptyCard: {
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.xxl, marginTop: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  emptyTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  emptySub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant, textAlign: 'center', marginTop: 4, marginBottom: Spacing.lg },
  emptyResetBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: 10, borderRadius: BorderRadius.md },
  emptyResetTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onPrimary },
  tripCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  tripIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.successContainer, alignItems: 'center', justifyContent: 'center' },
  tripIconCancelled: { backgroundColor: Colors.errorContainer },
  tripIconScheduled: { backgroundColor: Colors.secondaryContainer },
  rideTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  tripMeta: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  priceCol: { alignItems: 'flex-end' },
  tripPrice: { fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd, fontWeight: FontWeight.bold, color: Colors.onSurface },
  tripPriceCancelled: { textDecorationLine: 'line-through', color: Colors.outlineVariant },
  statusPill: { backgroundColor: Colors.successContainer, borderRadius: BorderRadius.full, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
  statusPillCancelled: { backgroundColor: Colors.errorContainer },
  statusPillScheduled: { backgroundColor: Colors.secondaryContainer },
  statusPillTxt: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.success },
  statusPillTxtCancelled: { color: Colors.error },
  statusPillTxtScheduled: { color: Colors.secondary },
  routeContainer: { flexDirection: 'row', gap: Spacing.md, marginVertical: Spacing.md, paddingVertical: 4 },
  routeDotRow: { alignItems: 'center', width: 12, paddingTop: 4 },
  dotStart: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  routeLine: { width: 2, flex: 1, backgroundColor: Colors.outlineVariant + '60', marginVertical: 2 },
  dotEnd: { width: 8, height: 8, borderRadius: 2, backgroundColor: Colors.error },
  routeDetails: { flex: 1, gap: 6 },
  routeTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30',
  },
  driverMeta: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  cardActionRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  detailsBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  detailsBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant, fontWeight: FontWeight.medium },
  rebookBtn: { backgroundColor: Colors.primaryContainer, paddingHorizontal: 12, paddingVertical: 6, borderRadius: BorderRadius.sm },
  rebookBtnTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, fontWeight: FontWeight.bold, color: Colors.onPrimaryContainer },
});
