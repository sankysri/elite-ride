import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  ScrollView, StatusBar, Switch,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useFonts, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';

// Account Modals & Utilities
import ToastNotification from '../../components/account/ToastNotification';
import EditAvatarModal from '../../components/account/EditAvatarModal';
import PersonalDetailsModal, { ProfileData } from '../../components/account/PersonalDetailsModal';
import PrivacySecurityModal from '../../components/account/PrivacySecurityModal';
import SavedAddressesModal from '../../components/account/SavedAddressesModal';
import MembershipModal from '../../components/account/MembershipModal';
import RewardsModal from '../../components/account/RewardsModal';
import ReferralModal from '../../components/account/ReferralModal';
import CouponsModal from '../../components/account/CouponsModal';
import LiveChatModal from '../../components/account/LiveChatModal';
import SupportTicketsModal from '../../components/account/SupportTicketsModal';
import EmergencyContactsModal from '../../components/account/EmergencyContactsModal';
import LegalModal from '../../components/account/LegalModal';
import SignOutConfirmModal from '../../components/account/SignOutConfirmModal';

interface MenuItem {
  icon: string;
  label: string;
  arrow?: boolean;
  toggle?: boolean;
  badge?: string;
  actionKey?: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

const MENU_SECTIONS: MenuSection[] = [
  {
    title: 'Account',
    items: [
      { icon: '👤', label: 'Personal Details', arrow: true, actionKey: 'personal_details' },
      { icon: '🔒', label: 'Privacy & Security', arrow: true, actionKey: 'privacy_security' },
      { icon: '📍', label: 'Saved Addresses', arrow: true, actionKey: 'saved_addresses' },
    ],
  },
  {
    title: 'Rewards & Offers',
    items: [
      { icon: '⭐', label: 'Rewards Dashboard', arrow: true, actionKey: 'rewards' },
      { icon: '👥', label: 'Refer & Earn', arrow: true, badge: '₹100 bonus', actionKey: 'referral' },
      { icon: '🎟️', label: 'Coupons & Offers', arrow: true, actionKey: 'coupons' },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: '💬', label: 'Live Chat Support', arrow: true, actionKey: 'live_chat' },
      { icon: '📋', label: 'Track My Tickets', arrow: true, actionKey: 'track_tickets' },
      { icon: '🚨', label: 'Emergency Contacts', arrow: true, actionKey: 'emergency' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: '🔔', label: 'Notifications', toggle: true, actionKey: 'notif_toggle' },
      { icon: '📍', label: 'Location Services', toggle: true, actionKey: 'location_toggle' },
    ],
  },
  {
    title: 'Legal',
    items: [
      { icon: '📄', label: 'Terms of Service', arrow: true, actionKey: 'terms' },
      { icon: '🛡️', label: 'Privacy Policy', arrow: true, actionKey: 'privacy_policy' },
    ],
  },
];

export default function AccountScreen() {
  const [notif, setNotif] = useState(true);
  const [location, setLocation] = useState(true);
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium });

  // User Profile State
  const [profile, setProfile] = useState<ProfileData>({
    name: 'Saurabh Sharma',
    phone: '+91 98765 43210',
    email: 'saurabh@eliteride.app',
    gender: 'Male',
    dob: '14 / 08 / 1995',
    emergencyContact: '+91 98123 45678',
  });

  const [avatarEmoji, setAvatarEmoji] = useState('👤');
  const [avatarBg, setAvatarBg] = useState('#f6f3f5');

  // Modal Visibility States
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
  };

  const handleMenuPress = (item: MenuItem) => {
    if (item.toggle) return;
    if (item.actionKey) {
      setActiveModal(item.actionKey);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top','bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Floating Toast Notification */}
      <ToastNotification
        message={toast?.message || null}
        type={toast?.type}
        onHide={() => setToast(null)}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Profile card */}
        <View style={styles.profileCard}>
          <TouchableOpacity
            style={styles.avatarWrap}
            activeOpacity={0.8}
            onPress={() => setActiveModal('edit_avatar')}
          >
            <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
              <Text style={{ fontSize: 44 }}>{avatarEmoji}</Text>
            </View>
            <View style={styles.editBadge}>
              <Text style={styles.editBadgeIcon}>✏️</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profilePhone}>{profile.phone}</Text>
          <View style={styles.profileBadgeRow}>
            <View style={styles.profileBadge}>
              <Text style={styles.profileBadgeText}>⭐ Gold Member</Text>
            </View>
            <View style={styles.profileBadgeDivider} />
            <Text style={styles.profileStats}>48 rides</Text>
          </View>
        </View>

        {/* Membership card */}
        <TouchableOpacity
          style={styles.memberCard}
          activeOpacity={0.8}
          onPress={() => setActiveModal('membership')}
        >
          <View>
            <Text style={styles.memberTitle}>🏆 EliteRide Gold</Text>
            <Text style={styles.memberSub}>Renews Aug 14, 2026 • Free cancellations</Text>
          </View>
          <Text style={styles.memberArrow}>›</Text>
        </TouchableOpacity>

        {/* Menu sections */}
        {MENU_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, i) => (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.menuItem, i < section.items.length - 1 && styles.menuItemBorder]}
                  activeOpacity={item.toggle ? 1 : 0.7}
                  onPress={() => handleMenuPress(item)}
                >
                  <Text style={{ fontSize: 20 }}>{item.icon}</Text>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  {(item as any).badge && (
                    <View style={styles.menuBadge}>
                      <Text style={styles.menuBadgeText}>{(item as any).badge}</Text>
                    </View>
                  )}
                  <View style={styles.menuRight}>
                    {item.arrow && <Text style={styles.menuArrow}>›</Text>}
                    {item.toggle && (
                      <Switch
                        value={item.label === 'Notifications' ? notif : location}
                        onValueChange={(v) => {
                          if (item.label === 'Notifications') {
                            setNotif(v);
                            showToast(`Push Notifications turned ${v ? 'ON' : 'OFF'}`);
                          } else {
                            setLocation(v);
                            showToast(`Location precision ${v ? 'Enabled' : 'Disabled'}`);
                          }
                        }}
                        trackColor={{ false: Colors.outlineVariant, true: Colors.primary }}
                        thumbColor={Colors.surface}
                      />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Sign out */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={() => setActiveModal('sign_out')}
          activeOpacity={0.8}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>EliteRide v1.0.0 • Passenger App</Text>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* --- ALL INTERACTIVE MODALS --- */}

      {/* 1. Edit Profile Avatar */}
      <EditAvatarModal
        visible={activeModal === 'edit_avatar'}
        onClose={() => setActiveModal(null)}
        currentAvatar={avatarEmoji}
        onSaveAvatar={(emoji, bg) => {
          setAvatarEmoji(emoji);
          setAvatarBg(bg);
          showToast('Profile avatar updated successfully!');
        }}
      />

      {/* 2. Personal Details */}
      <PersonalDetailsModal
        visible={activeModal === 'personal_details'}
        onClose={() => setActiveModal(null)}
        profileData={profile}
        onSaveProfile={(newData) => {
          setProfile(newData);
          showToast('Personal details updated successfully!');
        }}
      />

      {/* 3. Privacy & Security */}
      <PrivacySecurityModal
        visible={activeModal === 'privacy_security'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 4. Saved Addresses */}
      <SavedAddressesModal
        visible={activeModal === 'saved_addresses'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 5. Membership Details */}
      <MembershipModal
        visible={activeModal === 'membership'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 6. Rewards Dashboard */}
      <RewardsModal
        visible={activeModal === 'rewards'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 7. Refer & Earn */}
      <ReferralModal
        visible={activeModal === 'referral'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 8. Coupons & Offers */}
      <CouponsModal
        visible={activeModal === 'coupons'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 9. Live Chat Support */}
      <LiveChatModal
        visible={activeModal === 'live_chat'}
        onClose={() => setActiveModal(null)}
      />

      {/* 10. Track My Tickets */}
      <SupportTicketsModal
        visible={activeModal === 'track_tickets'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 11. Emergency Contacts */}
      <EmergencyContactsModal
        visible={activeModal === 'emergency'}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
      />

      {/* 12. Legal Terms & Privacy */}
      <LegalModal
        visible={activeModal === 'terms' || activeModal === 'privacy_policy'}
        type={activeModal === 'terms' ? 'terms' : activeModal === 'privacy_policy' ? 'privacy' : null}
        onClose={() => setActiveModal(null)}
      />

      {/* 13. Sign Out Confirmation */}
      <SignOutConfirmModal
        visible={activeModal === 'sign_out'}
        onClose={() => setActiveModal(null)}
        onConfirm={() => {
          setActiveModal(null);
          router.replace('/(auth)/login');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg },
  profileCard: {
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  avatarWrap: { position: 'relative', marginBottom: Spacing.md },
  avatar: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 3, borderColor: Colors.outlineVariant,
    alignItems: 'center', justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.background,
  },
  editBadgeIcon: { fontSize: 12 },
  profileName: { fontFamily: 'Inter_500Medium', fontSize: 22, fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: 4 },
  profilePhone: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant, marginBottom: Spacing.md },
  profileBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  profileBadge: { backgroundColor: Colors.tertiaryFixed, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: 4 },
  profileBadgeText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  profileBadgeDivider: { width: 1, height: 16, backgroundColor: Colors.outlineVariant },
  profileStats: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  memberCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.primaryContainer,
    borderRadius: BorderRadius.md, padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  memberTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.semiBold, color: Colors.onPrimaryContainer },
  memberSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onPrimaryContainer + 'CC', marginTop: 2 },
  memberArrow: { fontSize: 22, color: Colors.onPrimaryContainer, marginLeft: 'auto' },
  section: { marginBottom: Spacing.lg },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd,
    fontWeight: FontWeight.semiBold, color: Colors.onSurfaceVariant,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  sectionCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.lg, paddingVertical: 14,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '40' },
  menuLabel: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurface },
  menuBadge: { backgroundColor: Colors.successContainer, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  menuBadgeText: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.semiBold, color: Colors.success },
  menuRight: {},
  menuArrow: { fontSize: 20, color: Colors.outline },
  signOutBtn: {
    borderRadius: BorderRadius.md,
    paddingVertical: 14, alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.errorContainer,
    backgroundColor: Colors.errorContainer,
    marginBottom: Spacing.md,
  },
  signOutText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onErrorContainer },
  version: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.outlineVariant, textAlign: 'center', marginBottom: Spacing.md },
});
