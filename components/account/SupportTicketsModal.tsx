import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

export interface TicketItem {
  id: string;
  ticketNo: string;
  subject: string;
  category: string;
  status: 'In Progress' | 'Resolved' | 'Pending';
  date: string;
  description: string;
}

interface SupportTicketsModalProps {
  visible: boolean;
  onClose: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

const INITIAL_TICKETS: TicketItem[] = [
  {
    id: 't1',
    ticketNo: '#TK-9820',
    subject: 'Fare calculation discrepancy on Trip #4810',
    category: 'Billing & Tolls',
    status: 'In Progress',
    date: 'Aug 07, 2026',
    description: 'Highway toll charge was added twice to the final receipt.',
  },
  {
    id: 't2',
    ticketNo: '#TK-9481',
    subject: 'Left wireless headphones in vehicle',
    category: 'Lost & Found',
    status: 'Resolved',
    date: 'Aug 02, 2026',
    description: 'Driver contacted passenger and safely returned lost item at hotel reception.',
  },
];

export default function SupportTicketsModal({
  visible,
  onClose,
  onShowToast,
}: SupportTicketsModalProps) {
  const [tickets, setTickets] = useState<TicketItem[]>(INITIAL_TICKETS);
  const [showNewForm, setShowNewForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Billing & Tolls');
  const [description, setDescription] = useState('');

  const handleCreateTicket = () => {
    if (!subject.trim() || !description.trim()) {
      onShowToast('Please fill out the ticket subject and description', 'warning');
      return;
    }

    const newTicket: TicketItem = {
      id: Date.now().toString(),
      ticketNo: `#TK-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: subject.trim(),
      category,
      status: 'Pending',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      description: description.trim(),
    };

    setTickets((prev) => [newTicket, ...prev]);
    setSubject('');
    setDescription('');
    setShowNewForm(false);
    onShowToast(`Support ticket ${newTicket.ticketNo} submitted successfully!`);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Track My Tickets</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {!showNewForm ? (
            <>
              <TouchableOpacity
                style={styles.newTicketBtn}
                onPress={() => setShowNewForm(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.newTicketBtnText}>+ File New Support Ticket</Text>
              </TouchableOpacity>

              <Text style={styles.sectionTitle}>Your Support Tickets ({tickets.length})</Text>

              {tickets.map((t) => (
                <View key={t.id} style={styles.ticketCard}>
                  <View style={styles.ticketHeader}>
                    <Text style={styles.ticketNo}>{t.ticketNo}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        t.status === 'Resolved' && styles.bgResolved,
                        t.status === 'In Progress' && styles.bgProgress,
                        t.status === 'Pending' && styles.bgPending,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          t.status === 'Resolved' && styles.txtResolved,
                          t.status === 'In Progress' && styles.txtProgress,
                          t.status === 'Pending' && styles.txtPending,
                        ]}
                      >
                        {t.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.ticketSubject}>{t.subject}</Text>
                  <Text style={styles.ticketDesc}>{t.description}</Text>

                  <View style={styles.ticketFooter}>
                    <Text style={styles.categoryTag}>📁 {t.category}</Text>
                    <Text style={styles.dateText}>📅 {t.date}</Text>
                  </View>
                </View>
              ))}
            </>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>File a Support Ticket</Text>

              <Text style={styles.label}>Category</Text>
              <View style={styles.catRow}>
                {['Billing & Tolls', 'Lost & Found', 'Driver Feedback', 'App Feature'].map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.catChip, category === c && styles.catChipSelected]}
                    onPress={() => setCategory(c)}
                  >
                    <Text style={[styles.catText, category === c && styles.catTextSelected]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Subject</Text>
              <TextInput
                style={styles.input}
                value={subject}
                onChangeText={setSubject}
                placeholder="Brief summary of the issue"
                placeholderTextColor={Colors.outline}
              />

              <Text style={styles.label}>Detailed Description</Text>
              <TextInput
                style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                value={description}
                onChangeText={setDescription}
                placeholder="Provide trip ID, date, or details..."
                multiline
                numberOfLines={4}
                placeholderTextColor={Colors.outline}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowNewForm(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.submitBtn}
                  onPress={handleCreateTicket}
                >
                  <Text style={styles.submitText}>Submit Ticket</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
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
  newTicketBtn: {
    backgroundColor: Colors.primary, paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md, alignItems: 'center',
    marginBottom: Spacing.lg, ...Shadow.sm,
  },
  newTicketBtnText: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg,
    fontWeight: FontWeight.bold, color: Colors.onPrimary,
  },
  sectionTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  ticketCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.lg,
    marginBottom: Spacing.md, borderWidth: 1,
    borderColor: Colors.outlineVariant + '40', ...Shadow.sm,
  },
  ticketHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.xs },
  ticketNo: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, fontWeight: FontWeight.bold, color: Colors.accent },
  statusBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
  statusText: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold },
  bgResolved: { backgroundColor: Colors.successContainer },
  txtResolved: { color: Colors.success },
  bgProgress: { backgroundColor: Colors.warningContainer },
  txtProgress: { color: Colors.warning },
  bgPending: { backgroundColor: Colors.secondaryContainer },
  txtPending: { color: Colors.onSecondaryContainer },
  ticketSubject: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onSurface, marginTop: 4 },
  ticketDesc: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant, marginTop: 4 },
  ticketFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.md, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.outlineVariant + '30' },
  categoryTag: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.outline },
  dateText: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.outline },
  formCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40', ...Shadow.sm,
  },
  formTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface, marginBottom: Spacing.md,
  },
  label: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurface, marginBottom: 4, marginTop: Spacing.sm },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.outlineVariant },
  catChipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  catTextSelected: { color: Colors.onPrimary },
  input: {
    backgroundColor: Colors.background, borderWidth: 1,
    borderColor: Colors.outlineVariant, borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd,
    color: Colors.onSurface, marginBottom: Spacing.sm,
  },
  btnRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  cancelBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center',
    borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.outlineVariant,
  },
  cancelText: { fontFamily: 'Inter_500Medium', color: Colors.onSurfaceVariant },
  submitBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center',
    borderRadius: BorderRadius.sm, backgroundColor: Colors.primary,
  },
  submitText: { fontFamily: 'Inter_500Medium', color: Colors.onPrimary, fontWeight: FontWeight.bold },
});
