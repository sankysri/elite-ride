import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView, StatusBar, Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import ToastNotification from '../../components/account/ToastNotification';
import AddMoneyModal from '../../components/wallet/AddMoneyModal';
import TransferMoneyModal from '../../components/wallet/TransferMoneyModal';
import AddPaymentMethodModal, { PaymentMethodItem } from '../../components/wallet/AddPaymentMethodModal';
import RedeemPointsModal from '../../components/wallet/RedeemPointsModal';
import TransactionDetailsModal, { TransactionItem } from '../../components/wallet/TransactionDetailsModal';
import AutoTopUpModal from '../../components/wallet/AutoTopUpModal';

const INITIAL_TRANSACTIONS: TransactionItem[] = [
  { id: 't1', type: 'debit', icon: '🚘', title: 'Prime Sedan Ride', sub: 'Today, 2:30 PM', amount: '-₹149.00', category: 'Ride', paymentSource: 'EliteRide Wallet', refId: 'TXN-98401298' },
  { id: 't2', type: 'credit', icon: '🎁', title: 'Referral Bonus Reward', sub: 'Jul 13, 10:00 AM', amount: '+₹100.00', category: 'Reward', paymentSource: 'EliteRide Rewards', refId: 'TXN-98400112' },
  { id: 't3', type: 'credit', icon: '💳', title: 'Wallet Top-up via HDFC', sub: 'Jul 12, 9:00 AM', amount: '+₹500.00', category: 'Top-up', paymentSource: 'HDFC Credit Card (**** 4291)', refId: 'TXN-98399045' },
  { id: 't4', type: 'debit', icon: '🚕', title: 'Mini Ride to Times Square', sub: 'Jul 11, 8:15 AM', amount: '-₹89.00', category: 'Ride', paymentSource: 'EliteRide Wallet', refId: 'TXN-98380122' },
  { id: 't5', type: 'debit', icon: '🛺', title: 'Auto Ride to Mall', sub: 'Jul 8, 3:45 PM', amount: '-₹49.00', category: 'Ride', paymentSource: 'PhonePe UPI', refId: 'TXN-98350100' },
  { id: 't6', type: 'credit', icon: '⭐', title: 'Points Cashback Redemption', sub: 'Jul 5, 6:20 PM', amount: '+₹25.00', category: 'Reward', paymentSource: 'Reward Conversion', refId: 'TXN-98310044' },
];

const INITIAL_PAYMENT_METHODS: PaymentMethodItem[] = [
  { icon: '💳', label: 'HDFC Credit Card', sub: '**** 4291', default: true },
  { icon: '📱', label: 'PhonePe UPI', sub: 'saurabh@ybl', default: false },
  { icon: '⚡', label: 'Google Pay', sub: 'saurabh@okicici', default: false },
];

export default function WalletScreen() {
  // Balance & Points State
  const [balance, setBalance] = useState<number>(1247.50);
  const [rewardPoints, setRewardPoints] = useState<number>(1240);
  const [transactions, setTransactions] = useState<TransactionItem[]>(INITIAL_TRANSACTIONS);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>(INITIAL_PAYMENT_METHODS);

  // Filter state for transactions
  const [txFilter, setTxFilter] = useState<'all' | 'debit' | 'credit'>('all');

  // Modals state
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  // Toast state
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
  };

  // Filtered transactions
  const filteredTransactions = transactions.filter((tx) => {
    if (txFilter === 'debit') return tx.type === 'debit';
    if (txFilter === 'credit') return tx.type === 'credit';
    return true;
  });

  // Action handlers
  const handleAddMoneySuccess = (amount: number, source: string) => {
    const newBal = balance + amount;
    setBalance(newBal);
    const newTx: TransactionItem = {
      id: `t_${Date.now()}`,
      type: 'credit',
      icon: '💳',
      title: 'Wallet Top-up',
      sub: 'Just Now',
      amount: `+₹${amount.toFixed(2)}`,
      category: 'Top-up',
      paymentSource: source,
      refId: `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`,
    };
    setTransactions([newTx, ...transactions]);
    showToast(`₹${amount.toLocaleString('en-IN')} added to your wallet successfully!`);
  };

  const handleTransferSuccess = (amount: number, recipient: string) => {
    const newBal = balance - amount;
    setBalance(newBal);
    const newTx: TransactionItem = {
      id: `t_${Date.now()}`,
      type: 'debit',
      icon: '↗️',
      title: `Transfer to ${recipient.slice(0, 14)}...`,
      sub: 'Just Now',
      amount: `-₹${amount.toFixed(2)}`,
      category: 'Transfer',
      paymentSource: 'EliteRide Wallet',
      refId: `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`,
    };
    setTransactions([newTx, ...transactions]);
    showToast(`Transferred ₹${amount.toLocaleString('en-IN')} to ${recipient}`);
  };

  const handleRedeemPointsSuccess = (pointsRedeemed: number, cashValue: number) => {
    setRewardPoints(rewardPoints - pointsRedeemed);
    setBalance(balance + cashValue);
    const newTx: TransactionItem = {
      id: `t_${Date.now()}`,
      type: 'credit',
      icon: '⭐',
      title: `${pointsRedeemed} Points Redeemed`,
      sub: 'Just Now',
      amount: `+₹${cashValue.toFixed(2)}`,
      category: 'Reward',
      paymentSource: 'Reward Points',
      refId: `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`,
    };
    setTransactions([newTx, ...transactions]);
    showToast(`Redeemed ${pointsRedeemed} points for ₹${cashValue} wallet cash!`);
  };

  const handleAddPaymentMethod = (method: PaymentMethodItem) => {
    setPaymentMethods([...paymentMethods, method]);
    showToast(`${method.label} added to payment methods!`);
  };

  const handleSetDefaultPayment = (index: number) => {
    const updated = paymentMethods.map((pm, i) => ({
      ...pm,
      default: i === index,
    }));
    setPaymentMethods(updated);
    showToast(`${paymentMethods[index].label} set as default payment method`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Floating Toast Notification */}
      <ToastNotification
        message={toast?.message || null}
        type={toast?.type}
        onHide={() => setToast(null)}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Digital Wallet</Text>
            <Text style={styles.headerSub}>Manage funds, payment methods & reward points</Text>
          </View>
        </View>

        {/* Premium Metallic Gradient Digital Balance Card */}
        <LinearGradient
          colors={['#0f172a', '#1e293b', '#334155']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          {/* Top Card Row */}
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardChipRow}>
              <View style={styles.chipGraphic}>
                <View style={styles.chipLine} />
              </View>
              <Text style={styles.contactlessIcon}>📡</Text>
            </View>
            <Text style={styles.cardBrand}>EliteRide Pay</Text>
          </View>

          {/* Balance Amount */}
          <Text style={styles.balanceLabel}>AVAILABLE BALANCE</Text>
          <Text style={styles.balanceAmount}>₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>

          {/* Account Number Preview */}
          <Text style={styles.cardNumber}>•••• •••• •••• 8842</Text>

          {/* Quick Action Button Bar */}
          <View style={styles.balanceActions}>
            <TouchableOpacity
              style={styles.balanceBtn}
              activeOpacity={0.8}
              onPress={() => setActiveModal('add_money')}
            >
              <Text style={styles.balanceBtnIcon}>＋</Text>
              <Text style={styles.balanceBtnText}>Add Money</Text>
            </TouchableOpacity>

            <View style={styles.balanceBtnDivider} />

            <TouchableOpacity
              style={styles.balanceBtn}
              activeOpacity={0.8}
              onPress={() => setActiveModal('transfer_money')}
            >
              <Text style={styles.balanceBtnIcon}>↗</Text>
              <Text style={styles.balanceBtnText}>Transfer</Text>
            </TouchableOpacity>

            <View style={styles.balanceBtnDivider} />

            <TouchableOpacity
              style={styles.balanceBtn}
              activeOpacity={0.8}
              onPress={() => setActiveModal('auto_topup')}
            >
              <Text style={styles.balanceBtnIcon}>⚡</Text>
              <Text style={styles.balanceBtnText}>Auto Top-Up</Text>
            </TouchableOpacity>
          </View>

          {/* Decorative background glow circles */}
          <View style={styles.cardCircle1} />
          <View style={styles.cardCircle2} />
        </LinearGradient>

        {/* Rewards Banner */}
        <TouchableOpacity
          style={styles.rewardsBanner}
          activeOpacity={0.85}
          onPress={() => setActiveModal('redeem_points')}
        >
          <View style={styles.rewardsIconWrap}>
            <Text style={{ fontSize: 26 }}>⭐</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rewardsTitle}>{rewardPoints.toLocaleString()} Elite Rewards</Text>
            <Text style={styles.rewardsSub}>
              Worth ₹{(rewardPoints / 100 * 5).toFixed(2)} Wallet Cash • Redeem anytime
            </Text>
          </View>
          <View style={styles.redeemBadge}>
            <Text style={styles.redeemBadgeTxt}>Redeem ›</Text>
          </View>
        </TouchableOpacity>

        {/* Saved Payment Methods */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>SAVED PAYMENT METHODS</Text>
        </View>

        <View style={styles.pmList}>
          {paymentMethods.map((pm, i) => (
            <TouchableOpacity
              key={pm.label + i}
              style={[styles.pmCard, pm.default && styles.pmCardDefault]}
              activeOpacity={0.8}
              onPress={() => handleSetDefaultPayment(i)}
            >
              <Text style={{ fontSize: 24 }}>{pm.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.pmLabel}>{pm.label}</Text>
                <Text style={styles.pmSub}>{pm.sub}</Text>
              </View>
              {pm.default ? (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultText}>Default</Text>
                </View>
              ) : (
                <Text style={styles.makeDefaultTxt}>Set Default</Text>
              )}
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={styles.addPmBtn}
            activeOpacity={0.8}
            onPress={() => setActiveModal('add_pm')}
          >
            <Text style={styles.addPmIcon}>＋</Text>
            <Text style={styles.addPmText}>Add Payment Method</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions with Filter Chips */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>RECENT TRANSACTIONS</Text>
          <View style={styles.txFilterRow}>
            {[
              { id: 'all', label: 'All' },
              { id: 'debit', label: 'Rides' },
              { id: 'credit', label: 'Credits' },
            ].map((f) => {
              const active = txFilter === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[styles.txFilterChip, active && styles.txFilterChipActive]}
                  onPress={() => setTxFilter(f.id as any)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.txFilterTxt, active && styles.txFilterTxtActive]}>{f.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.txList}>
          {filteredTransactions.length === 0 ? (
            <View style={styles.emptyTxCard}>
              <Text style={styles.emptyTxTxt}>No transactions in this category.</Text>
            </View>
          ) : (
            filteredTransactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <TouchableOpacity
                  key={tx.id}
                  style={styles.txRow}
                  activeOpacity={0.8}
                  onPress={() => setSelectedTx(tx)}
                >
                  <View style={[styles.txIcon, isCredit && styles.txIconCredit]}>
                    <Text style={{ fontSize: 18 }}>{tx.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txSub}>{tx.sub} • {tx.category || 'Ride'}</Text>
                  </View>
                  <Text style={[styles.txAmount, isCredit && styles.txAmountCredit]}>
                    {tx.amount}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* --- ALL INTERACTIVE WALLET MODALS --- */}
      <AddMoneyModal
        visible={activeModal === 'add_money'}
        currentBalance={balance}
        onClose={() => setActiveModal(null)}
        onAddSuccess={handleAddMoneySuccess}
      />

      <TransferMoneyModal
        visible={activeModal === 'transfer_money'}
        currentBalance={balance}
        onClose={() => setActiveModal(null)}
        onTransferSuccess={handleTransferSuccess}
      />

      <RedeemPointsModal
        visible={activeModal === 'redeem_points'}
        rewardPoints={rewardPoints}
        onClose={() => setActiveModal(null)}
        onRedeemSuccess={handleRedeemPointsSuccess}
      />

      <AddPaymentMethodModal
        visible={activeModal === 'add_pm'}
        onClose={() => setActiveModal(null)}
        onAddMethod={handleAddPaymentMethod}
      />

      <AutoTopUpModal
        visible={activeModal === 'auto_topup'}
        onClose={() => setActiveModal(null)}
        onSave={(enabled, threshold, amount) => {
          showToast(`Auto Top-Up ${enabled ? 'Enabled' : 'Disabled'} (Threshold: ₹${threshold}, Reload: ₹${amount})`);
        }}
      />

      <TransactionDetailsModal
        visible={!!selectedTx}
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
        onCopyRef={(refId) => {
          showToast(`Copied Ref ID #${refId} to clipboard!`, 'info');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg },
  header: { marginBottom: Spacing.md },
  headerTitle: { fontFamily: 'Inter_500Medium', fontSize: 24, fontWeight: FontWeight.bold, color: Colors.onSurface },
  headerSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  balanceCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    position: 'relative',
    ...Shadow.md,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  cardChipRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  chipGraphic: { width: 34, height: 24, borderRadius: 4, backgroundColor: '#d97706', padding: 3, justifyContent: 'center' },
  chipLine: { height: 2, backgroundColor: 'rgba(255,255,255,0.6)' },
  contactlessIcon: { fontSize: 16 },
  cardBrand: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.surfaceContainerLowest, letterSpacing: 0.5 },
  balanceLabel: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: 'rgba(255,255,255,0.7)', letterSpacing: 1, marginBottom: 2 },
  balanceAmount: { fontFamily: 'Inter_500Medium', fontSize: 36, fontWeight: FontWeight.bold, color: Colors.surfaceContainerLowest, letterSpacing: -1, marginBottom: Spacing.xs },
  cardNumber: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: 'rgba(255,255,255,0.6)', letterSpacing: 2, marginBottom: Spacing.lg },
  balanceActions: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  balanceBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 12 },
  balanceBtnDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 8 },
  balanceBtnIcon: { fontSize: 16, color: Colors.surfaceContainerLowest },
  balanceBtnText: { fontFamily: 'Inter_500Medium', fontSize: 12, fontWeight: FontWeight.bold, color: Colors.surfaceContainerLowest },
  cardCircle1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.04)', top: -40, right: -40 },
  cardCircle2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.03)', bottom: -30, left: -20 },
  rewardsBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.tertiaryFixed,
    borderRadius: BorderRadius.lg, padding: Spacing.md,
    marginBottom: Spacing.xl,
    borderWidth: 1, borderColor: Colors.tertiaryFixedDim,
    ...Shadow.sm,
  },
  rewardsIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  rewardsTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.bold, color: Colors.onTertiaryFixed },
  rewardsSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onTertiaryFixedVariant, marginTop: 2 },
  redeemBadge: { backgroundColor: Colors.tertiaryContainer, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: 6 },
  redeemBadgeTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm, fontWeight: FontWeight.bold, color: Colors.onTertiaryContainer },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionLabel: { fontFamily: 'Inter_500Medium', fontSize: 11, fontWeight: FontWeight.bold, color: Colors.onSurfaceVariant, letterSpacing: 0.5 },
  pmList: { marginBottom: Spacing.xl, gap: Spacing.sm },
  pmCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    ...Shadow.sm,
  },
  pmCardDefault: { borderColor: Colors.successContainer, backgroundColor: Colors.surfaceContainerLowest },
  pmLabel: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  pmSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  defaultBadge: { backgroundColor: Colors.successContainer, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  defaultText: { fontFamily: 'Inter_500Medium', fontSize: 10, fontWeight: FontWeight.bold, color: Colors.success },
  makeDefaultTxt: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelSm, color: Colors.outline, textDecorationLine: 'underline' },
  addPmBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    borderRadius: BorderRadius.md, padding: Spacing.md,
    borderWidth: 1.5, borderColor: Colors.outlineVariant,
    borderStyle: 'dashed', backgroundColor: Colors.surfaceContainerLowest,
  },
  addPmIcon: { fontSize: 18, color: Colors.onSurfaceVariant },
  addPmText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurfaceVariant },
  txFilterRow: { flexDirection: 'row', gap: 4 },
  txFilterChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceContainerLow },
  txFilterChipActive: { backgroundColor: Colors.primary },
  txFilterTxt: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.onSurfaceVariant },
  txFilterTxtActive: { color: Colors.onPrimary, fontWeight: FontWeight.bold },
  txList: { gap: Spacing.sm },
  emptyTxCard: { padding: Spacing.xl, alignItems: 'center', backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.md },
  emptyTxTxt: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurfaceVariant },
  txRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
  },
  txIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center' },
  txIconCredit: { backgroundColor: Colors.successContainer },
  txTitle: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyMd, fontWeight: FontWeight.semiBold, color: Colors.onSurface },
  txSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2 },
  txAmount: { fontFamily: 'Inter_500Medium', fontSize: FontSize.bodyLg, fontWeight: FontWeight.bold, color: Colors.onSurface },
  txAmountCredit: { color: Colors.success },
});
