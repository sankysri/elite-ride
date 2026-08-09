import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  ScrollView, StatusBar, Dimensions, Modal, Pressable
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

const { width } = Dimensions.get('window');

interface RideType {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  seats: number;
  category: 'popular' | 'luxury' | 'budget' | 'standard';
  eta: string;
  price: string;
  priceNum: number;
  originalPrice?: string;
  tag: string | null;
  tagType?: 'popular' | 'premium' | 'cheapest';
  features: string[];
}

const RIDE_TYPES: RideType[] = [
  {
    id: 'mini',
    name: 'Mini',
    emoji: '🚗',
    desc: 'Economy hatchback for everyday commute',
    seats: 4,
    category: 'budget',
    eta: '3 min away',
    price: '₹89',
    priceNum: 89,
    originalPrice: '₹105',
    tag: null,
    features: ['Compact & Agile', 'AC Standard', 'Pocket Friendly'],
  },
  {
    id: 'prime',
    name: 'Prime Sedan',
    emoji: '🚙',
    desc: 'Top-rated sedans with extra legroom',
    seats: 4,
    category: 'popular',
    eta: '5 min away',
    price: '₹149',
    priceNum: 149,
    tag: 'Popular',
    tagType: 'popular',
    features: ['Top Rated Drivers', 'Spacious Legroom', 'Complimentary Water', 'Quiet Ride Option'],
  },
  {
    id: 'suv',
    name: 'Prime SUV',
    emoji: '🚐',
    desc: 'Spacious 6-seaters for family & luggage',
    seats: 6,
    category: 'popular',
    eta: '8 min away',
    price: '₹229',
    priceNum: 229,
    tag: 'Spacious',
    tagType: 'popular',
    features: ['Seats up to 6', 'Extra Large Boot Space', 'Dual Air Conditioning', 'Ideal for Airport Trips'],
  },
  {
    id: 'elite',
    name: 'Elite',
    emoji: '🏎️',
    desc: 'Luxury executive sedans & premium service',
    seats: 4,
    category: 'luxury',
    eta: '10 min away',
    price: '₹399',
    priceNum: 399,
    tag: '⭐ Premium',
    tagType: 'premium',
    features: ['Executive Luxury Sedans', '5-Star Platinum Drivers', 'Leather Interiors', 'Priority Pickup'],
  },
  {
    id: 'auto',
    name: 'Auto',
    emoji: '🛺',
    desc: 'Fast, budget auto-rickshaws',
    seats: 3,
    category: 'budget',
    eta: '2 min away',
    price: '₹49',
    priceNum: 49,
    originalPrice: '₹60',
    tag: 'Cheapest',
    tagType: 'cheapest',
    features: ['Quickest for City Traffic', 'Direct Doorstep Pickup', 'Unbeatable Rates'],
  },
];

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Rides' },
  { id: 'popular', label: 'Popular' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'budget', label: 'Budget' },
];

const PAYMENT_OPTIONS = [
  { id: 'card', name: 'Card', icon: '💳', sub: '•••• 4242' },
  { id: 'upi', name: 'GPay / UPI', icon: '📱', sub: 'Instant' },
  { id: 'cash', name: 'Cash', icon: '💵', sub: 'Pay driver' },
  { id: 'wallet', name: 'Wallet', icon: '👛', sub: '₹450 Bal' },
];

function computeRouteMetrics(destinationName: string, distanceParam?: string, durationParam?: string) {
  let distStr = distanceParam;
  let durStr = durationParam;

  if (distStr && distStr !== 'Live Result' && distStr.includes('km')) {
    const num = parseFloat(distStr);
    if (!isNaN(num) && num > 0) {
      if (!durStr) {
        let mins = 5;
        if (num <= 1) mins = 2;
        else if (num <= 5) mins = Math.round(num * 2.5);
        else if (num <= 15) mins = Math.round(num * 2.2);
        else if (num <= 35) mins = Math.round(num * 1.4);
        else mins = Math.round(num * 1.5);
        durStr = `~${mins} min`;
      }
      return { distanceStr: distStr, durationStr: durStr, distKm: num };
    }
  }

  const destLower = (destinationName || '').toLowerCase();
  let distKm = 12.4;
  let mins = 28;

  if (destLower.includes('airport') || destLower.includes('indira gandhi') || destLower.includes('terminal')) {
    distKm = 32.0;
    mins = 45;
  } else if (destLower.includes('cyber city') || destLower.includes('gurugram') || destLower.includes('gurgaon')) {
    distKm = 38.0;
    mins = 55;
  } else if (destLower.includes('gaur city') || destLower.includes('mall') || destLower.includes('shopping')) {
    distKm = 2.8;
    mins = 8;
  } else if (destLower.includes('sector 52') || destLower.includes('metro') || destLower.includes('railway')) {
    distKm = 4.2;
    mins = 12;
  } else if (destLower.includes('fortis') || destLower.includes('hospital') || destLower.includes('medical')) {
    distKm = 7.1;
    mins = 18;
  } else if (destLower.includes('home') || destLower.includes('nirala')) {
    distKm = 0.8;
    mins = 3;
  } else if (destinationName) {
    let hash = 0;
    for (let i = 0; i < destinationName.length; i++) {
      hash = (hash << 5) - hash + destinationName.charCodeAt(i);
      hash |= 0;
    }
    const absHash = Math.abs(hash);
    distKm = parseFloat((3.5 + (absHash % 120) / 10).toFixed(1));
    mins = Math.round(distKm * 2.2);
  }

  distStr = `${distKm} km`;
  durStr = `~${mins} min`;

  return { distanceStr: distStr, durationStr: durStr, distKm };
}

export default function RideSelectScreen() {
  const insets = useSafeAreaInsets();
  const { pickup, destination, destinationSub, distance, duration } = useLocalSearchParams<{
    pickup?: string;
    destination?: string;
    destinationSub?: string;
    distance?: string;
    duration?: string;
  }>();
  const destName = destination || 'Gaur City Mall';
  const pickupLocationName = pickup && pickup !== 'Current Location' ? pickup : 'Tower 3, Nirala Estate, Greater Noida';
  
  const routeMetrics = computeRouteMetrics(destName, distance, duration);

  const [selected, setSelected] = useState('prime');
  const [activeFilter, setActiveFilter] = useState('all');
  const [payment, setPayment] = useState(PAYMENT_OPTIONS[0]);
  const [promoApplied, setPromoApplied] = useState(true);
  const [detailRideModal, setDetailRideModal] = useState<RideType | null>(null);

  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  const triggerHaptic = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // safe fallback on web
    }
  };

  const handleSelectRide = (id: string) => {
    triggerHaptic();
    setSelected(id);
  };

  const handleSelectPayment = (opt: typeof PAYMENT_OPTIONS[0]) => {
    triggerHaptic();
    setPayment(opt);
  };

  const handleFilterChange = (filterId: string) => {
    triggerHaptic();
    setActiveFilter(filterId);
  };

  const calculatedRides = RIDE_TYPES.map((ride) => {
    let basePrice = ride.priceNum;
    if (Math.abs(routeMetrics.distKm - 2.8) > 0.3) {
      let perKm = 14;
      let base = 45;
      if (ride.id === 'auto') { base = 30; perKm = 9; }
      else if (ride.id === 'mini') { base = 45; perKm = 14; }
      else if (ride.id === 'prime') { base = 65; perKm = 18; }
      else if (ride.id === 'suv') { base = 95; perKm = 24; }
      else if (ride.id === 'elite') { base = 150; perKm = 38; }

      basePrice = Math.round(base + routeMetrics.distKm * perKm);
    }
    const origPriceNum = Math.round(basePrice * 1.2);

    return {
      ...ride,
      priceNum: basePrice,
      price: `₹${basePrice}`,
      originalPrice: `₹${origPriceNum}`,
    };
  });

  const filteredRides = calculatedRides.filter((ride) => {
    if (activeFilter === 'all') return true;
    return ride.category === activeFilter;
  });

  const selectedRide = calculatedRides.find((r) => r.id === selected) || calculatedRides[1];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            triggerHaptic();
            router.back();
          }}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.routeTitle} numberOfLines={1}>{destName}</Text>
          <Text style={styles.routeSub} numberOfLines={1}>from {pickupLocationName}</Text>
        </View>

        <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Route summary bar widget */}
        <View style={styles.routeBarCard}>
          <View style={styles.routeTimeline}>
            <View style={styles.dotPickup} />
            <View style={styles.timelineLine} />
            <View style={styles.dotDest} />
          </View>

          <View style={styles.routeAddressCol}>
            <Text style={styles.routeAddressText} numberOfLines={1}>
              {pickupLocationName}
            </Text>
            <Text style={styles.routeDestText} numberOfLines={1}>
              {destName}
            </Text>
          </View>

          <View style={styles.routeMetricsBadge}>
            <Text style={styles.metricDistance}>{routeMetrics.distanceStr}</Text>
            <Text style={styles.metricEta}>{routeMetrics.durationStr}</Text>
          </View>
        </View>

        {/* Quick Filter Category Tabs */}
        <View style={styles.filterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {CATEGORY_FILTERS.map((cat) => {
              const isActive = activeFilter === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.filterChip, isActive && styles.filterChipActive]}
                  onPress={() => handleFilterChange(cat.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Section Label */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>Available Options</Text>
          <Text style={styles.sectionSubLabel}>{filteredRides.length} rides nearby</Text>
        </View>

        {/* Ride Option Cards */}
        <View style={styles.rideList}>
          {filteredRides.map((ride) => {
            const isSelected = selected === ride.id;
            return (
              <TouchableOpacity
                key={ride.id}
                style={[styles.rideCard, isSelected && styles.rideCardSelected]}
                onPress={() => handleSelectRide(ride.id)}
                activeOpacity={0.85}
              >
                {/* Vehicle Thumbnail Box */}
                <View style={[styles.rideEmojiBox, isSelected && styles.rideEmojiBoxSelected]}>
                  <Text style={{ fontSize: 32 }}>{ride.emoji}</Text>
                </View>

                {/* Middle Info */}
                <View style={styles.rideBody}>
                  <View style={styles.rideTitleRow}>
                    <Text style={styles.rideName}>{ride.name}</Text>
                    {ride.tag && (
                      <View style={[
                        styles.rideTag,
                        ride.tagType === 'popular' && styles.rideTagPopular,
                        ride.tagType === 'premium' && styles.rideTagPremium,
                        ride.tagType === 'cheapest' && styles.rideTagCheap,
                      ]}>
                        <Text style={[
                          styles.rideTagText,
                          ride.tagType === 'popular' && styles.rideTagTextPopular,
                          ride.tagType === 'premium' && styles.rideTagTextPremium,
                          ride.tagType === 'cheapest' && styles.rideTagTextCheap,
                        ]}>
                          {ride.tag}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.rideMetaText} numberOfLines={1}>
                    👤 {ride.seats} seats • {ride.eta}
                  </Text>
                  
                  <Text style={styles.rideDescSnippet} numberOfLines={1}>
                    {ride.desc}
                  </Text>
                </View>

                {/* Right Price & Selection */}
                <View style={styles.rideRightCol}>
                  <View style={styles.priceContainer}>
                    {ride.originalPrice && (
                      <Text style={styles.originalPriceText}>{ride.originalPrice}</Text>
                    )}
                    <Text style={styles.ridePriceText}>{ride.price}</Text>
                  </View>

                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.infoIconBtn}
                      onPress={(e) => {
                        e.stopPropagation();
                        triggerHaptic();
                        setDetailRideModal(ride);
                      }}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={styles.infoIconText}>ⓘ</Text>
                    </TouchableOpacity>

                    <View style={[styles.checkCircle, isSelected && styles.checkCircleSelected]}>
                      {isSelected ? (
                        <Text style={styles.checkIcon}>✓</Text>
                      ) : (
                        <View style={styles.checkCircleUnselected} />
                      )}
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Payment Methods Section */}
        <Text style={styles.sectionLabelMargin}>Payment Method</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.paymentScrollView}
          contentContainerStyle={styles.paymentScrollContent}
        >
          {PAYMENT_OPTIONS.map((opt) => {
            const isSelected = payment.id === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.paymentCard, isSelected && styles.paymentCardActive]}
                onPress={() => handleSelectPayment(opt)}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 20 }}>{opt.icon}</Text>
                <View>
                  <Text style={[styles.paymentName, isSelected && styles.paymentNameActive]}>{opt.name}</Text>
                  <Text style={styles.paymentSub}>{opt.sub}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Coupon / Promo Card */}
        <TouchableOpacity
          style={styles.couponCard}
          onPress={() => {
            triggerHaptic();
            setPromoApplied(!promoApplied);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.couponIconBox}>
            <Text style={{ fontSize: 20 }}>🎟️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.couponTitle}>
              {promoApplied ? 'ELITE50 Discount Applied' : 'Apply Coupon or Promo Code'}
            </Text>
            <Text style={styles.couponSub}>
              {promoApplied ? 'You saved ₹30 on this ride!' : 'Tap to unlock exclusive offers'}
            </Text>
          </View>
          <View style={[styles.couponBadge, promoApplied && styles.couponBadgeApplied]}>
            <Text style={[styles.couponBadgeText, promoApplied && styles.couponBadgeTextApplied]}>
              {promoApplied ? 'APPLIED ✓' : 'APPLY'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Spacing for sticky bottom bar */}
        <View style={{ height: 140 + Math.max(insets.bottom, 16) }} />
      </ScrollView>

      {/* Sticky Bottom Booking Bar */}
      <View style={[styles.bottomBarContainer, { paddingBottom: Math.max(insets.bottom + Spacing.md, 24) }]}>
        <View style={styles.bottomSummaryRow}>
          <View>
            <Text style={styles.bottomFareLabel}>Total Fare</Text>
            <View style={styles.bottomPriceRow}>
              <Text style={styles.bottomFareAmount}>{selectedRide.price}</Text>
              {promoApplied && <Text style={styles.strikePrice}>{selectedRide.originalPrice || '₹' + (selectedRide.priceNum + 30)}</Text>}
            </View>
          </View>

          <View style={styles.bottomEtaPill}>
            <Text style={styles.bottomEtaLabel}>PICKUP ETA</Text>
            <Text style={styles.bottomEtaValue}>{selectedRide.eta}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => {
            triggerHaptic();
            router.push({
              pathname: '/booking/searching',
              params: {
                rideId: selectedRide.id,
                rideName: selectedRide.name,
                price: selectedRide.price,
                eta: selectedRide.eta,
                pickup: pickupLocationName,
                destination: destName,
                payment: payment.name,
              },
            });
          }}
          activeOpacity={0.88}
        >
          <Text style={styles.bookBtnMainText}>Book {selectedRide.name}</Text>
          <View style={styles.bookBtnPaymentBadge}>
            <Text style={styles.bookBtnPaymentText}>{payment.icon} {payment.name}</Text>
            <Text style={styles.bookBtnArrow}>→</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Ride Details Info Modal */}
      {detailRideModal && (
        <Modal
          visible={!!detailRideModal}
          transparent
          animationType="slide"
          onRequestClose={() => setDetailRideModal(null)}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setDetailRideModal(null)}>
            <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalHandle} />
              
              <View style={styles.modalHeaderRow}>
                <View style={styles.modalEmojiContainer}>
                  <Text style={{ fontSize: 36 }}>{detailRideModal.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>{detailRideModal.name}</Text>
                  <Text style={styles.modalSubtitle}>{detailRideModal.desc}</Text>
                </View>
                <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setDetailRideModal(null)}>
                  <Text style={styles.modalCloseIcon}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalMetricsGrid}>
                <View style={styles.modalMetricItem}>
                  <Text style={styles.modalMetricValue}>👤 {detailRideModal.seats}</Text>
                  <Text style={styles.modalMetricLabel}>Seats</Text>
                </View>
                <View style={styles.modalMetricItem}>
                  <Text style={styles.modalMetricValue}>⏱️ {detailRideModal.eta}</Text>
                  <Text style={styles.modalMetricLabel}>Arrival Time</Text>
                </View>
                <View style={styles.modalMetricItem}>
                  <Text style={styles.modalMetricValue}>{detailRideModal.price}</Text>
                  <Text style={styles.modalMetricLabel}>Total Fare</Text>
                </View>
              </View>

              <Text style={styles.modalFeaturesTitle}>Ride Features & Guarantees</Text>
              <View style={styles.modalFeaturesList}>
                {detailRideModal.features.map((feat, index) => (
                  <View key={index} style={styles.modalFeatureItem}>
                    <Text style={styles.modalFeatureCheck}>✨</Text>
                    <Text style={styles.modalFeatureText}>{feat}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={styles.modalSelectBtn}
                onPress={() => {
                  setSelected(detailRideModal.id);
                  setDetailRideModal(null);
                  triggerHaptic();
                }}
              >
                <Text style={styles.modalSelectBtnText}>Select {detailRideModal.name}</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant + '30',
    backgroundColor: Colors.surfaceContainerLowest,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 20,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  headerTitleContainer: {
    flex: 1,
  },
  routeTitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleLg,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  routeSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant,
    marginTop: 1,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: {
    fontSize: 18,
  },

  /* Route Bar Card */
  routeBarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  routeTimeline: {
    alignItems: 'center',
    width: 16,
    marginRight: Spacing.sm,
  },
  dotPickup: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#16a34a',
  },
  timelineLine: {
    width: 2,
    height: 18,
    backgroundColor: Colors.outlineVariant,
    marginVertical: 2,
  },
  dotDest: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  routeAddressCol: {
    flex: 1,
    justifyContent: 'space-around',
    gap: 4,
  },
  routeAddressText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant,
  },
  routeDestText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurface,
  },
  routeMetricsBadge: {
    alignItems: 'flex-end',
    backgroundColor: Colors.surfaceContainerLow,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  metricDistance: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelMd,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  metricEta: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelSm,
    color: Colors.onSurfaceVariant,
  },

  /* Category Filters */
  filterSection: {
    marginVertical: Spacing.sm,
  },
  filterScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '60',
    backgroundColor: Colors.surfaceContainerLowest,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  filterChipTextActive: {
    color: Colors.onPrimary,
    fontWeight: FontWeight.semiBold,
  },

  /* Section Header */
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  sectionLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelLg,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionSubLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant,
  },
  sectionLabelMargin: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelLg,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xs,
  },

  /* Ride List */
  rideList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  rideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant + '50',
    backgroundColor: Colors.surfaceContainerLowest,
    gap: Spacing.md,
  },
  rideCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceContainerLowest,
    ...Shadow.md,
  },
  rideEmojiBox: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rideEmojiBoxSelected: {
    backgroundColor: Colors.primaryFixed + '50',
  },
  rideBody: {
    flex: 1,
  },
  rideTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 2,
    flexWrap: 'wrap',
  },
  rideName: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  rideTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  rideTagPopular: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  rideTagPremium: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  rideTagCheap: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  rideTagText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    fontWeight: FontWeight.bold,
  },
  rideTagTextPopular: { color: '#1d4ed8' },
  rideTagTextPremium: { color: '#b45309' },
  rideTagTextCheap: { color: '#15803d' },

  rideMetaText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelMd,
    color: Colors.onSurface,
    marginTop: 2,
  },
  rideDescSnippet: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelSm,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },

  /* Right column */
  rideRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 60,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  originalPriceText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  ridePriceText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleLg,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoIconBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIconText: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  checkCircleSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  checkCircleUnselected: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.transparent,
  },
  checkIcon: {
    color: Colors.onPrimary,
    fontSize: 12,
    fontWeight: FontWeight.bold,
  },

  /* Payment Scroll Section */
  paymentScrollView: {
    marginTop: Spacing.xs,
  },
  paymentScrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant + '50',
    backgroundColor: Colors.surfaceContainerLowest,
  },
  paymentCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFixed + '30',
  },
  paymentName: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurface,
    fontWeight: FontWeight.medium,
  },
  paymentNameActive: {
    fontWeight: FontWeight.bold,
  },
  paymentSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.onSurfaceVariant,
  },

  /* Coupon Card */
  couponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  couponIconBox: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: '#fef3c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponTitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  couponSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelSm,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  couponBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceContainerLow,
  },
  couponBadgeApplied: {
    backgroundColor: '#dcfce7',
  },
  couponBadgeText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: Colors.onSurfaceVariant,
  },
  couponBadgeTextApplied: {
    color: '#15803d',
  },

  /* Bottom Booking Bar */
  bottomBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant + '30',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
    ...Shadow.topBar,
  },
  bottomSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  bottomFareLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant,
  },
  bottomPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
  },
  bottomFareAmount: {
    fontFamily: 'Inter_500Medium',
    fontSize: 28,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  strikePrice: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  bottomEtaPill: {
    alignItems: 'flex-end',
  },
  bottomEtaLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.5,
  },
  bottomEtaValue: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  bookButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadow.md,
  },
  bookBtnMainText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold,
    color: Colors.onPrimary,
  },
  bookBtnPaymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  bookBtnPaymentText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.labelMd,
    color: Colors.onPrimary,
    fontWeight: FontWeight.medium,
  },
  bookBtnArrow: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: Colors.onPrimary,
    fontWeight: FontWeight.bold,
  },

  /* Modal Details Sheet */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.outlineVariant,
    alignSelf: 'center',
    marginBottom: Spacing.xs,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  modalEmojiContainer: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleLg,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  modalSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseIcon: {
    fontSize: 14,
    color: Colors.onSurfaceVariant,
  },
  modalMetricsGrid: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    justifyContent: 'space-around',
    marginVertical: Spacing.xs,
  },
  modalMetricItem: {
    alignItems: 'center',
  },
  modalMetricValue: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
  },
  modalMetricLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.labelSm,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  modalFeaturesTitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.bold,
    color: Colors.onSurface,
    marginTop: Spacing.xs,
  },
  modalFeaturesList: {
    gap: 8,
  },
  modalFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  modalFeatureCheck: {
    fontSize: 14,
  },
  modalFeatureText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurface,
  },
  modalSelectBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  modalSelectBtnText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold,
    color: Colors.onPrimary,
  },
});
