import React from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';

interface LegalModalProps {
  visible: boolean;
  type: 'terms' | 'privacy' | null;
  onClose: () => void;
}

export default function LegalModal({ visible, type, onClose }: LegalModalProps) {
  if (!type) return null;

  const isTerms = type === 'terms';

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {isTerms ? 'Terms of Service' : 'Privacy Policy'}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.effectiveDate}>Last updated: August 01, 2026</Text>

          {isTerms ? (
            <>
              <Text style={styles.heading}>1. Acceptance of Terms</Text>
              <Text style={styles.body}>
                By accessing and using EliteRide services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
              </Text>

              <Text style={styles.heading}>2. Passenger Account & Security</Text>
              <Text style={styles.body}>
                You are responsible for maintaining the confidentiality of your account credentials. All activity occurring under your profile remains your sole responsibility.
              </Text>

              <Text style={styles.heading}>3. Fare Calculations & Payments</Text>
              <Text style={styles.body}>
                Fares are calculated based on distance, duration, demand surges, and applicable toll fees. All payments are securely processed via tokenized payment gateways.
              </Text>

              <Text style={styles.heading}>4. Cancellation Policy</Text>
              <Text style={styles.body}>
                Gold and Platinum members enjoy zero cancellation fees up to 5 minutes after driver dispatch. Standard cancellations beyond 5 minutes incur a minor driver compensation fee.
              </Text>

              <Text style={styles.heading}>5. Passenger Code of Conduct</Text>
              <Text style={styles.body}>
                EliteRide maintains zero tolerance for harassment, discrimination, or damage to driver vehicles. Violation of safety rules will result in immediate account suspension.
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.heading}>1. Information We Collect</Text>
              <Text style={styles.body}>
                We collect personal information necessary to deliver high-quality transportation services, including your name, contact details, payment information, and device location data.
              </Text>

              <Text style={styles.heading}>2. Use of Precise Location Data</Text>
              <Text style={styles.body}>
                Location coordinates are accessed when the app is open or during active rides to match you with nearby drivers, optimize pickup routes, and calculate accurate fares.
              </Text>

              <Text style={styles.heading}>3. Data Protection & Encryption</Text>
              <Text style={styles.body}>
                All network communication with EliteRide servers is encrypted using standard TLS 1.3 encryption. Payment credentials are handled in compliance with PCI-DSS standards.
              </Text>

              <Text style={styles.heading}>4. Third-Party Sharing</Text>
              <Text style={styles.body}>
                We do not sell your personal data. We share necessary location and trip information exclusively with matched vehicle drivers and emergency responders when SOS is activated.
              </Text>

              <Text style={styles.heading}>5. Your Privacy Rights</Text>
              <Text style={styles.body}>
                You reserve the right to access, rectify, or request deletion of your personal data at any time via the Privacy & Security settings in your account tab.
              </Text>
            </>
          )}

          <TouchableOpacity style={styles.acknowledgeBtn} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.acknowledgeBtnText}>Close & Understand</Text>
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
  effectiveDate: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd,
    color: Colors.outline, marginBottom: Spacing.lg,
  },
  heading: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onSurface,
    marginTop: Spacing.md, marginBottom: Spacing.xs,
  },
  body: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurfaceVariant, lineHeight: 22, marginBottom: Spacing.md,
  },
  acknowledgeBtn: {
    backgroundColor: Colors.primary, paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md, alignItems: 'center',
    marginTop: Spacing.xl, marginBottom: Spacing.xl,
  },
  acknowledgeBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onPrimary,
  },
});
