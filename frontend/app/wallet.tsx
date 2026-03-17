import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useGameStore } from '../src/store/gameStore';

const COIN_PACKAGES = [
  { id: 'pack_50', amount: 50, coins: 500, bonus: 0, popular: false },
  { id: 'pack_100', amount: 100, coins: 1100, bonus: 100, popular: true },
  { id: 'pack_500', amount: 500, coins: 6000, bonus: 1000, popular: false },
  { id: 'pack_1000', amount: 1000, coins: 13000, bonus: 2000, popular: false },
];

const GIFT_CARDS = [
  { id: 'amazon', name: 'Amazon', icon: '🛒', color: '#FF9900', min: 100, max: 10000 },
  { id: 'flipkart', name: 'Flipkart', icon: '🛍️', color: '#2874F0', min: 100, max: 10000 },
  { id: 'blinkit', name: 'Blinkit', icon: '⚡', color: '#F8CB00', min: 100, max: 5000 },
  { id: 'meesho', name: 'Meesho', icon: '🎀', color: '#F43397', min: 100, max: 5000 },
  { id: 'myntra', name: 'Myntra', icon: '👗', color: '#FF3F6C', min: 100, max: 10000 },
];

export default function WalletScreen() {
  const router = useRouter();
  const {
    user,
    walletInfo,
    loadWallet,
    createDeposit,
    confirmDeposit,
    createWithdrawal,
    getWithdrawals,
    refreshUser,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi'>('upi');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedGiftCard, setSelectedGiftCard] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [currentDeposit, setCurrentDeposit] = useState<any>(null);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      loadWallet();
      loadWithdrawals();
    }
  }, [user]);

  const loadWithdrawals = async () => {
    const data = await getWithdrawals();
    setWithdrawals(data);
  };

  const handleDeposit = async () => {
    if (!selectedPackage) {
      Alert.alert('Error', 'Please select a package');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const deposit = await createDeposit(selectedPackage, paymentMethod);
    
    if (deposit) {
      setCurrentDeposit(deposit);
      setShowPaymentModal(true);
    }
  };

  const handleConfirmPayment = async () => {
    if (!currentDeposit) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const success = await confirmDeposit(currentDeposit.id);
    
    if (success) {
      setShowPaymentModal(false);
      setCurrentDeposit(null);
      setSelectedPackage(null);
      Alert.alert('Success!', 'Payment confirmed! Coins added to your account.');
    } else {
      Alert.alert('Error', 'Payment confirmation failed');
    }
  };

  const handleWithdraw = async () => {
    const amount = parseInt(withdrawAmount);
    
    if (!amount || amount < 100) {
      Alert.alert('Error', 'Minimum withdrawal is ₹100');
      return;
    }

    if (!selectedGiftCard) {
      Alert.alert('Error', 'Please select a gift card');
      return;
    }

    if (!email || !email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email');
      return;
    }

    if (!walletInfo || amount > walletInfo.withdrawable) {
      Alert.alert('Error', 'Insufficient withdrawable balance');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await createWithdrawal(amount, selectedGiftCard, email);
    
    if (result) {
      Alert.alert(
        'Request Submitted!',
        'Your withdrawal request has been submitted. Admin will review and send your gift card within 24 hours.',
        [{ text: 'OK', onPress: () => {
          setWithdrawAmount('');
          setSelectedGiftCard(null);
          setEmail('');
          loadWithdrawals();
        }}]
      );
    }
  };

  if (!user) return null;

  return (
    <LinearGradient colors={['#1a0a2a', '#0a0515', '#1a0a2a']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="#FFD700" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>💰 Wallet</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Balance Card */}
        <LinearGradient
          colors={['#3a1a5a', '#2a1040']}
          style={styles.balanceCard}
        >
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceLabel}>Bonus Balance</Text>
              <Text style={styles.bonusValue}>₹{walletInfo?.bonus_balance || user.bonus_balance}</Text>
              <Text style={styles.balanceNote}>(Play only)</Text>
            </View>
            <View style={styles.balanceItemDivider} />
            <View style={styles.balanceItem}>
              <Text style={styles.balanceLabel}>Withdrawable</Text>
              <Text style={styles.withdrawableValue}>₹{walletInfo?.withdrawable || user.real_balance}</Text>
              <Text style={styles.balanceNote}>(Winnings)</Text>
            </View>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Balance</Text>
            <Text style={styles.totalValue}>₹{(walletInfo?.total_balance || user.bonus_balance + user.real_balance).toLocaleString()}</Text>
          </View>
        </LinearGradient>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'deposit' && styles.tabActive]}
            onPress={() => setActiveTab('deposit')}
          >
            <Ionicons name="add-circle" size={20} color={activeTab === 'deposit' ? '#1a0a2a' : '#888'} />
            <Text style={[styles.tabText, activeTab === 'deposit' && styles.tabTextActive]}>Add Money</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'withdraw' && styles.tabActive]}
            onPress={() => setActiveTab('withdraw')}
          >
            <Ionicons name="gift" size={20} color={activeTab === 'withdraw' ? '#1a0a2a' : '#888'} />
            <Text style={[styles.tabText, activeTab === 'withdraw' && styles.tabTextActive]}>Withdraw</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {activeTab === 'deposit' ? (
            <View style={styles.depositSection}>
              <Text style={styles.sectionTitle}>Select Package</Text>
              <View style={styles.packagesGrid}>
                {COIN_PACKAGES.map((pkg) => (
                  <TouchableOpacity
                    key={pkg.id}
                    style={[
                      styles.packageCard,
                      selectedPackage === pkg.id && styles.packageCardActive,
                    ]}
                    onPress={() => setSelectedPackage(pkg.id)}
                  >
                    {pkg.popular && (
                      <View style={styles.popularBadge}>
                        <Text style={styles.popularText}>POPULAR</Text>
                      </View>
                    )}
                    <Text style={styles.packagePrice}>₹{pkg.amount}</Text>
                    <Text style={styles.packageCoins}>{pkg.coins} coins</Text>
                    {pkg.bonus > 0 && (
                      <Text style={styles.packageBonus}>+{pkg.bonus} bonus</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Payment Method</Text>
              <View style={styles.paymentMethods}>
                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMethod === 'upi' && styles.paymentOptionActive,
                  ]}
                  onPress={() => setPaymentMethod('upi')}
                >
                  <Text style={styles.paymentIcon}>📱</Text>
                  <Text style={[styles.paymentText, paymentMethod === 'upi' && styles.paymentTextActive]}>UPI</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMethod === 'razorpay' && styles.paymentOptionActive,
                  ]}
                  onPress={() => setPaymentMethod('razorpay')}
                >
                  <Text style={styles.paymentIcon}>💳</Text>
                  <Text style={[styles.paymentText, paymentMethod === 'razorpay' && styles.paymentTextActive]}>Razorpay</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.actionButton, !selectedPackage && styles.actionButtonDisabled]}
                onPress={handleDeposit}
                disabled={!selectedPackage}
              >
                <LinearGradient
                  colors={selectedPackage ? ['#4CAF50', '#45a049'] : ['#666', '#555']}
                  style={styles.actionGradient}
                >
                  <Text style={styles.actionText}>ADD MONEY</Text>
                </LinearGradient>
              </TouchableOpacity>

              <Text style={styles.noteText}>* Payments are MOCKED for demo. Click "Confirm Payment" to simulate.</Text>
            </View>
          ) : (
            <View style={styles.withdrawSection}>
              <Text style={styles.sectionTitle}>Select Gift Card</Text>
              <View style={styles.giftCardsGrid}>
                {GIFT_CARDS.map((card) => (
                  <TouchableOpacity
                    key={card.id}
                    style={[
                      styles.giftCard,
                      selectedGiftCard === card.id && styles.giftCardActive,
                      { borderColor: selectedGiftCard === card.id ? card.color : '#3a2a4a' },
                    ]}
                    onPress={() => setSelectedGiftCard(card.id)}
                  >
                    <Text style={styles.giftCardIcon}>{card.icon}</Text>
                    <Text style={styles.giftCardName}>{card.name}</Text>
                    <Text style={styles.giftCardRange}>₹{card.min}-{card.max}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Withdrawal Amount</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.inputPrefix}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="Enter amount"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={withdrawAmount}
                  onChangeText={setWithdrawAmount}
                />
              </View>
              <Text style={styles.helperText}>Min: ₹100 | Available: ₹{walletInfo?.withdrawable || 0}</Text>

              <Text style={styles.sectionTitle}>Email for Gift Card</Text>
              <TextInput
                style={styles.emailInput}
                placeholder="your@email.com"
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  (!selectedGiftCard || !withdrawAmount || !email) && styles.actionButtonDisabled,
                ]}
                onPress={handleWithdraw}
                disabled={!selectedGiftCard || !withdrawAmount || !email}
              >
                <LinearGradient
                  colors={(selectedGiftCard && withdrawAmount && email) ? ['#FF6B00', '#FF8C00'] : ['#666', '#555']}
                  style={styles.actionGradient}
                >
                  <Text style={styles.actionText}>REQUEST WITHDRAWAL</Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Withdrawal History */}
              {withdrawals.length > 0 && (
                <View style={styles.historySection}>
                  <Text style={styles.sectionTitle}>Recent Withdrawals</Text>
                  {withdrawals.slice(0, 5).map((w: any) => (
                    <View key={w.id} style={styles.historyItem}>
                      <View>
                        <Text style={styles.historyAmount}>₹{w.amount} - {w.gift_card_name}</Text>
                        <Text style={styles.historyDate}>{new Date(w.timestamp).toLocaleDateString()}</Text>
                      </View>
                      <View style={[
                        styles.statusBadge,
                        { backgroundColor: w.status === 'completed' ? '#4CAF50' : w.status === 'pending' ? '#FF9800' : '#f44336' }
                      ]}>
                        <Text style={styles.statusText}>{w.status.toUpperCase()}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Payment Modal (MOCK) */}
        <Modal visible={showPaymentModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Complete Payment</Text>
              <Text style={styles.modalSubtitle}>(Demo Mode)</Text>
              
              {currentDeposit && (
                <View style={styles.paymentDetails}>
                  <Text style={styles.paymentDetailText}>Amount: ₹{currentDeposit.amount}</Text>
                  <Text style={styles.paymentDetailText}>Coins: {currentDeposit.coins}</Text>
                  {currentDeposit.bonus_coins > 0 && (
                    <Text style={styles.paymentDetailText}>Bonus: +{currentDeposit.bonus_coins}</Text>
                  )}
                  {paymentMethod === 'upi' && (
                    <View style={styles.upiInfo}>
                      <Text style={styles.upiLabel}>UPI ID:</Text>
                      <Text style={styles.upiId}>{currentDeposit.upi_id}</Text>
                    </View>
                  )}
                </View>
              )}

              <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmPayment}>
                <LinearGradient colors={['#4CAF50', '#45a049']} style={styles.confirmGradient}>
                  <Text style={styles.confirmText}>CONFIRM PAYMENT</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowPaymentModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFD700' },
  placeholder: { width: 38 },
  balanceCard: {
    marginHorizontal: 15,
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  balanceItem: { alignItems: 'center', flex: 1 },
  balanceItemDivider: { width: 1, backgroundColor: '#FFD700', opacity: 0.3 },
  balanceLabel: { fontSize: 12, color: '#888', marginBottom: 5 },
  bonusValue: { fontSize: 24, fontWeight: 'bold', color: '#FFD700' },
  withdrawableValue: { fontSize: 24, fontWeight: 'bold', color: '#4CAF50' },
  balanceNote: { fontSize: 10, color: '#666', marginTop: 2 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,215,0,0.2)',
  },
  totalLabel: { fontSize: 14, color: '#DAA520' },
  totalValue: { fontSize: 28, fontWeight: 'bold', color: '#FFD700' },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 15,
    marginTop: 20,
    backgroundColor: '#2a1a3a',
    borderRadius: 15,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  tabActive: { backgroundColor: '#FFD700' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#888' },
  tabTextActive: { color: '#1a0a2a' },
  content: { flex: 1, padding: 15 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DAA520',
    marginBottom: 12,
    marginTop: 15,
  },
  depositSection: {},
  packagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  packageCard: {
    width: '48%',
    backgroundColor: '#2a1a3a',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3a2a4a',
    position: 'relative',
  },
  packageCardActive: {
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255,215,0,0.1)',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    right: 10,
    backgroundColor: '#FF6B00',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  popularText: { fontSize: 8, fontWeight: 'bold', color: '#fff' },
  packagePrice: { fontSize: 24, fontWeight: 'bold', color: '#FFD700' },
  packageCoins: { fontSize: 14, color: '#fff', marginTop: 5 },
  packageBonus: { fontSize: 12, color: '#4CAF50', marginTop: 3 },
  paymentMethods: {
    flexDirection: 'row',
    gap: 10,
  },
  paymentOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a1a3a',
    borderRadius: 12,
    padding: 15,
    gap: 8,
    borderWidth: 2,
    borderColor: '#3a2a4a',
  },
  paymentOptionActive: {
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255,215,0,0.1)',
  },
  paymentIcon: { fontSize: 24 },
  paymentText: { fontSize: 14, fontWeight: '600', color: '#888' },
  paymentTextActive: { color: '#FFD700' },
  actionButton: {
    marginTop: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  actionButtonDisabled: { opacity: 0.5 },
  actionGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  noteText: {
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
    marginTop: 15,
    fontStyle: 'italic',
  },
  withdrawSection: {},
  giftCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  giftCard: {
    width: '31%',
    backgroundColor: '#2a1a3a',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  giftCardActive: { backgroundColor: 'rgba(255,255,255,0.05)' },
  giftCardIcon: { fontSize: 28 },
  giftCardName: { fontSize: 11, fontWeight: '600', color: '#fff', marginTop: 5 },
  giftCardRange: { fontSize: 9, color: '#888', marginTop: 2 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a1a3a',
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  inputPrefix: { fontSize: 20, fontWeight: 'bold', color: '#FFD700', marginRight: 5 },
  amountInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 18,
    color: '#fff',
  },
  helperText: { fontSize: 11, color: '#888', marginTop: 5 },
  emailInput: {
    backgroundColor: '#2a1a3a',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 15,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  historySection: { marginTop: 30 },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2a1a3a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  historyAmount: { fontSize: 14, fontWeight: '600', color: '#fff' },
  historyDate: { fontSize: 11, color: '#888', marginTop: 3 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: { fontSize: 10, fontWeight: 'bold', color: '#fff' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#2a1a3a',
    borderRadius: 25,
    padding: 30,
    width: '85%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFD700' },
  modalSubtitle: { fontSize: 12, color: '#888', marginBottom: 20 },
  paymentDetails: {
    width: '100%',
    backgroundColor: '#1a0a2a',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  paymentDetailText: { fontSize: 16, color: '#fff', marginBottom: 8 },
  upiInfo: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#3a2a4a',
  },
  upiLabel: { fontSize: 12, color: '#888' },
  upiId: { fontSize: 18, fontWeight: 'bold', color: '#4CAF50', marginTop: 5 },
  confirmButton: { width: '100%', borderRadius: 15, overflow: 'hidden' },
  confirmGradient: { paddingVertical: 15, alignItems: 'center' },
  confirmText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  cancelButton: { marginTop: 15 },
  cancelText: { fontSize: 14, color: '#888' },
});
