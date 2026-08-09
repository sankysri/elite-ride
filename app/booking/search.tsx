import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  StatusBar,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { reverseGeocodeCoords, searchLocations, SearchResultItem } from '../../utils/geocoding';

type LocationItem = SearchResultItem;

const DEFAULT_REAL_ADDRESS = 'Tower 3, Nirala Estate, Greater Noida';

const RECENT: LocationItem[] = [
  { id: '1', icon: '✈️', title: 'Indira Gandhi International Airport', sub: 'Terminal 3, New Delhi', type: 'recent', distance: '32 km', category: 'airport' },
  { id: '2', icon: '🏠', title: 'Home', sub: 'Tower 3, Nirala Estate, Greater Noida', type: 'saved', distance: '0.1 km', category: 'home' },
  { id: '3', icon: '💼', title: 'Work', sub: 'Cyber City, Sector 24, Gurugram', type: 'saved', distance: '38 km', category: 'work' },
  { id: '4', icon: '🚇', title: 'Sector 52 Metro Station', sub: 'Blue Line, Sector 52, Noida', type: 'recent', distance: '4.2 km', category: 'other' },
  { id: '5', icon: '🛒', title: 'Gaur City Mall', sub: 'Sector 4, Greater Noida West', type: 'recent', distance: '2.8 km', category: 'shopping' },
  { id: '6', icon: '🏥', title: 'Fortis Hospital', sub: 'Sector 62, Noida', type: 'recent', distance: '7.1 km', category: 'medical' },
];

const QUICK_CHIPS = [
  { id: 'c1', label: 'Home', icon: '🏠', item: RECENT[1] },
  { id: 'c2', label: 'Work', icon: '💼', item: RECENT[2] },
  { id: 'c3', label: 'Airport', icon: '✈️', item: RECENT[0] },
];

export default function SearchScreen() {
  const routeParams = useLocalSearchParams<{ pickupLocation?: string }>();
  const [query, setQuery] = useState('');
  const [pickupInputText, setPickupInputText] = useState('');
  const initialPickup = routeParams.pickupLocation && routeParams.pickupLocation !== 'Current Location'
    ? routeParams.pickupLocation
    : DEFAULT_REAL_ADDRESS;
  const [pickupQuery, setPickupQuery] = useState(initialPickup);
  const [activeInput, setActiveInput] = useState<'pickup' | 'dest'>('dest');
  const [activeFilter, setActiveFilter] = useState<'all' | 'saved' | 'recent'>('all');
  const [isLocating, setIsLocating] = useState(false);
  const [searchResults, setSearchResults] = useState<LocationItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const destInputRef = useRef<TextInput>(null);
  const pickupInputRef = useRef<TextInput>(null);

  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });

  const loadRealLocation = async () => {
    try {
      setIsLocating(true);
      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        permission = await Location.requestForegroundPermissionsAsync();
      }
      if (permission.status === Location.PermissionStatus.GRANTED) {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const name = await reverseGeocodeCoords(loc.coords.latitude, loc.coords.longitude);
        if (name) {
          setPickupQuery(name);
          setPickupInputText('');
        }
      }
    } catch (e) {
      console.log('Location error:', e);
    } finally {
      setIsLocating(false);
    }
  };

  useEffect(() => {
    if (routeParams.pickupLocation && routeParams.pickupLocation !== 'Current Location') {
      setPickupQuery(routeParams.pickupLocation);
    } else {
      loadRealLocation();
    }
  }, [routeParams.pickupLocation]);

  const activeSearchText = activeInput === 'pickup' ? pickupInputText : query;

  // Live location search effect with debouncing
  useEffect(() => {
    const text = activeSearchText.trim();
    if (!text) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchLocations(text);
        setSearchResults(results);
      } catch (e) {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [activeSearchText, activeInput]);

  let filteredList: LocationItem[] = [];
  if (activeSearchText.length > 0) {
    filteredList = searchResults;
  } else {
    filteredList = RECENT;
    if (activeFilter !== 'all') {
      filteredList = filteredList.filter((item) => item.type === activeFilter);
    }
  }

  const handleSelect = (item: LocationItem) => {
    if (activeInput === 'pickup') {
      setPickupQuery(item.title + (item.sub ? `, ${item.sub}` : ''));
      setPickupInputText('');
      setActiveInput('dest');
      setTimeout(() => {
        destInputRef.current?.focus();
      }, 100);
    } else {
      router.push({
        pathname: '/booking/ride-select',
        params: {
          pickup: pickupQuery,
          destination: item.title,
          destinationSub: item.sub,
          distance: item.distance,
        },
      });
    }
  };

  const openPickupMap = () => {
    router.push({
      pathname: '/booking/pin-drop',
      params: { mode: 'pickup' },
    });
  };

  const getIconContainerStyle = (category?: string) => {
    switch (category) {
      case 'home': return styles.iconBgHome;
      case 'work': return styles.iconBgWork;
      case 'airport': return styles.iconBgAirport;
      case 'medical': return styles.iconBgMedical;
      case 'shopping': return styles.iconBgShopping;
      case 'entertainment': return styles.iconBgEntertainment;
      default: return styles.iconBgDefault;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Navigation Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} activeOpacity={0.7}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>Plan Your Ride</Text>
        </View>
        <TouchableOpacity style={styles.mapToggle} onPress={() => router.push('/booking/pin-drop')} activeOpacity={0.8}>
          <Text style={styles.mapToggleIcon}>📍</Text>
          <Text style={styles.mapToggleText}>Map</Text>
        </TouchableOpacity>
      </View>

      {/* Main Route Card (Vertical Stack Layout) */}
      <View style={styles.cardWrapper}>
        <View style={styles.inputCard}>
          {/* Vertical Route Indicator Column */}
          <View style={styles.routeIndicatorColumn}>
            <View style={styles.pickupDot} />
            <View style={styles.connectingLine} />
            <View style={styles.destSquare} />
          </View>

          {/* Vertical Inputs Column */}
          <View style={styles.inputsColumn}>
            {/* Pickup Input (FROM) */}
            <View style={[styles.inputRow, activeInput === 'pickup' && styles.inputRowActive]}>
              <Text style={styles.inputLabel}>FROM</Text>
              <TextInput
                ref={pickupInputRef}
                style={[styles.inputField, styles.inputFieldPickupText]}
                value={activeInput === 'pickup' && pickupInputText !== '' ? pickupInputText : pickupQuery}
                onChangeText={(text) => {
                  setPickupInputText(text);
                  setPickupQuery(text);
                }}
                placeholder="Enter pickup location"
                placeholderTextColor={Colors.outline}
                onFocus={() => setActiveInput('pickup')}
              />
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  loadRealLocation();
                }}
                activeOpacity={0.7}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>{isLocating ? '⏳' : '↺'}</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} style={styles.targetBtn} onPress={openPickupMap}>
                <Text style={styles.targetIcon}>📍</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputDivider} />

            {/* Destination Input (TO) */}
            <View style={[styles.inputRow, activeInput === 'dest' && styles.inputRowActive]}>
              <Text style={styles.inputLabel}>TO</Text>
              <TextInput
                ref={destInputRef}
                style={[styles.inputField, styles.inputFieldDest]}
                value={query}
                onChangeText={setQuery}
                placeholder="Where to?"
                placeholderTextColor={Colors.outline}
                autoFocus
                onFocus={() => setActiveInput('dest')}
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery('')} activeOpacity={0.7} style={styles.clearBtn}>
                  <Text style={styles.clearBtnText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* Quick Action Chips & Extra Stop Row */}
        <View style={styles.actionsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScrollContent}>
            {QUICK_CHIPS.map((chip) => (
              <TouchableOpacity
                key={chip.id}
                style={styles.chipBtn}
                onPress={() => handleSelect(chip.item)}
                activeOpacity={0.75}
              >
                <Text style={styles.chipIcon}>{chip.icon}</Text>
                <Text style={styles.chipLabel}>{chip.label}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addStopChip}
              onPress={() => router.push('/booking/add-stops')}
              activeOpacity={0.75}
            >
              <Text style={styles.addStopPlus}>＋</Text>
              <Text style={styles.addStopText}>Add Stop</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      {/* Filter Tabs for Recent / Saved */}
      {activeSearchText.length === 0 && (
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterTab, activeFilter === 'all' && styles.filterTabActive]}
            onPress={() => setActiveFilter('all')}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterTabText, activeFilter === 'all' && styles.filterTabTextActive]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, activeFilter === 'saved' && styles.filterTabActive]}
            onPress={() => setActiveFilter('saved')}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterTabText, activeFilter === 'saved' && styles.filterTabTextActive]}>⭐ Saved</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, activeFilter === 'recent' && styles.filterTabActive]}
            onPress={() => setActiveFilter('recent')}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterTabText, activeFilter === 'recent' && styles.filterTabTextActive]}>🕒 Recent</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Results List */}
      <FlatList
        data={filteredList}
        keyExtractor={(item, idx) => item.id || `res_${idx}`}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.listHeaderRow}>
            <Text style={styles.listHeaderTitle}>
              {activeSearchText.length > 0
                ? isSearching ? 'Searching locations...' : `Search Results (${filteredList.length})`
                : activeFilter === 'saved' ? 'Saved Places' : activeFilter === 'recent' ? 'Recent Locations' : 'Recent & Saved'}
            </Text>
            {isSearching && (
              <ActivityIndicator size="small" color={Colors.primary} style={{ marginLeft: 8 }} />
            )}
          </View>
        }
        ListEmptyComponent={
          !isSearching && activeSearchText.length > 0 ? (
            <View style={styles.emptyStateContainer}>
              <Text style={styles.emptyStateTitle}>No places found</Text>
              <Text style={styles.emptyStateSub}>Try typing a different address or place name</Text>
              <TouchableOpacity
                style={styles.mapFallbackBtn}
                onPress={() => router.push('/booking/pin-drop')}
                activeOpacity={0.8}
              >
                <Text style={styles.mapFallbackText}>📍 Choose on Map</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.resultCard}
            onPress={() => handleSelect(item)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconAvatar, getIconContainerStyle(item.category)]}>
              <Text style={styles.iconEmoji}>{item.icon}</Text>
            </View>
            <View style={styles.resultInfo}>
              <View style={styles.titleRow}>
                <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
                {item.type === 'saved' && (
                  <View style={styles.savedBadge}>
                    <Text style={styles.savedBadgeText}>Saved</Text>
                  </View>
                )}
              </View>
              <Text style={styles.resultSub} numberOfLines={1}>{item.sub}</Text>
            </View>
            {item.distance && (
              <View style={styles.distanceBadge}>
                <Text style={styles.distanceText}>{item.distance}</Text>
              </View>
            )}
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardShouldPersistTaps="handled"
      />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    justifyContent: 'space-between',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  closeIcon: {
    fontSize: 16,
    color: Colors.onSurface,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 38,
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurface,
    textAlign: 'center',
  },
  mapToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadow.sm,
  },
  mapToggleIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  mapToggleText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurface,
  },

  // Main Card Wrapper
  cardWrapper: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  inputCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '80',
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    ...Shadow.md,
  },

  // Vertical Route Line Indicator
  routeIndicatorColumn: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginRight: Spacing.sm,
  },
  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981', // Vivid green
  },
  connectingLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.outlineVariant,
    marginVertical: 4,
  },
  destSquare: {
    width: 9,
    height: 9,
    borderRadius: 2,
    backgroundColor: Colors.primary, // Dark black square
  },

  // Inputs Column
  inputsColumn: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  inputRowActive: {
    backgroundColor: Colors.surfaceContainerLow + '60',
  },
  inputLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: Colors.outline,
    width: 38,
    letterSpacing: 0.5,
  },
  inputField: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurface,
    paddingVertical: 4,
  },
  inputFieldPickupText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    color: Colors.onSurface,
    paddingVertical: 6,
  },
  inputFieldDest: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.semiBold,
  },
  inputDivider: {
    height: 1,
    backgroundColor: Colors.outlineVariant + '50',
    marginVertical: 2,
  },
  targetBtn: {
    padding: 6,
    marginLeft: 4,
  },
  targetIcon: {
    fontSize: 16,
  },
  clearBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  clearBtnText: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    fontWeight: 'bold',
  },

  // Quick Chips & Actions
  actionsContainer: {
    marginTop: Spacing.sm,
  },
  chipsScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing.lg,
  },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '60',
    marginRight: Spacing.xs + 2,
    ...Shadow.sm,
  },
  chipIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  chipLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.onSurface,
    fontWeight: FontWeight.medium,
  },
  addStopChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryContainer + '15',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.accent + '30',
  },
  addStopPlus: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: 'bold',
    marginRight: 4,
  },
  addStopText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.accent,
    fontWeight: FontWeight.semiBold,
  },

  // Category Filter Tabs
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceContainerLow,
    marginRight: Spacing.xs,
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
  },
  filterTabText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  filterTabTextActive: {
    color: Colors.onPrimary,
    fontWeight: FontWeight.bold,
  },

  // Results Section
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
    paddingTop: Spacing.xs,
  },
  listHeaderRow: {
    marginVertical: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
  },
  listHeaderTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    fontWeight: FontWeight.semiBold,
    color: Colors.outline,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  emptyStateTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: Colors.onSurface,
    marginBottom: 4,
  },
  emptyStateSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  mapFallbackBtn: {
    backgroundColor: Colors.surfaceContainerLow,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  mapFallbackText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.onSurface,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  iconAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  iconBgHome: { backgroundColor: '#ffe4e6' },      // Rose tint
  iconBgWork: { backgroundColor: '#e0f2fe' },      // Sky tint
  iconBgAirport: { backgroundColor: '#e0e7ff' },   // Indigo tint
  iconBgMedical: { backgroundColor: '#dcfce7' },   // Emerald tint
  iconBgShopping: { backgroundColor: '#fef3c7' },  // Amber tint
  iconBgEntertainment: { backgroundColor: '#f3e8ff' }, // Purple tint
  iconBgDefault: { backgroundColor: Colors.surfaceContainerLow },

  iconEmoji: {
    fontSize: 20,
  },
  resultInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    fontWeight: FontWeight.semiBold,
    color: Colors.onSurface,
  },
  savedBadge: {
    backgroundColor: Colors.tertiaryFixed,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  savedBadgeText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    color: Colors.onTertiaryFixed,
    fontWeight: 'bold',
  },
  resultSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  distanceBadge: {
    backgroundColor: Colors.surfaceContainerLow,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    marginRight: 6,
  },
  distanceText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    color: Colors.outline,
  },
  chevron: {
    fontSize: 18,
    color: Colors.outlineVariant,
    fontWeight: '300',
    marginLeft: 2,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.outlineVariant + '35',
    marginLeft: 58,
  },
});

