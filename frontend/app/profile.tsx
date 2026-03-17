import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, G, Defs, RadialGradient, Stop } from 'react-native-svg';

import { useGameStore } from '../src/store/gameStore';

const AvatarSvg = ({ letter, size = 100 }: { letter: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <RadialGradient id="avatarGrad" cx="50%" cy="30%" r="70%">
        <Stop offset="0%" stopColor="#FFE55C" />
        <Stop offset="50%" stopColor="#FFD700" />
        <Stop offset="100%" stopColor="#B8860B" />
      </RadialGradient>
    </Defs>
    <Circle cx="50" cy="50" r="48" fill="url(#avatarGrad)" />
    <Circle cx="50" cy="50" r="45" fill="none" stroke="#8B4513" strokeWidth="2" />
  </Svg>
);

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useGameStore();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  if (!user) {
    router.replace('/');
    return null;
  }

  const getTitle = () => {
    if (user.level >= 50) return { title: 'Chakra Master', emoji: '👑' };
    if (user.level >= 30) return { title: 'Maharaja', emoji: '🐘' };
    if (user.level >= 20) return { title: 'Warrior', emoji: '⚔️' };
    if (user.level >= 10) return { title: 'Spinner', emoji: '🎰' };
    return { title: 'Beginner', emoji: '🌟' };
  };

  const titleData = getTitle();

  return (
    <LinearGradient colors={['#1a0a2a', '#0a0515', '#1a0a2a']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="#FFD700" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Profile Card */}
          <LinearGradient colors={['#3a1a5a', '#2a1040']} style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <AvatarSvg letter={user.username.charAt(0).toUpperCase()} size={100} />
              <Text style={styles.avatarText}>{user.username.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.username}>{user.username}</Text>
            <View style={styles.titleBadge}>
              <Text style={styles.titleEmoji}>{titleData.emoji}</Text>
              <Text style={styles.titleText}>{titleData.title}</Text>
            </View>
          </LinearGradient>

          {/* Level Section */}
          <View style={styles.levelSection}>
            <View style={styles.levelHeader}>
              <Text style={styles.sectionTitle}>Level Progress</Text>
              <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.levelBadge}>
                <Text style={styles.levelNumber}>LVL {user.level}</Text>
              </LinearGradient>
            </View>
            <View style={styles.xpBarContainer}>
              <View style={styles.xpBar}>
                <LinearGradient
                  colors={['#FFD700', '#FF8C00']}
                  style={[styles.xpFill, { width: `${Math.min(user.xp % 100, 100)}%` }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={styles.xpText}>{user.xp} XP</Text>
            </View>
          </View>

          {/* Wallet Summary */}
          <TouchableOpacity style={styles.walletSection} onPress={() => router.push('/wallet')}>
            <View style={styles.walletHeader}>
              <Text style={styles.sectionTitle}>💰 Wallet</Text>
              <Ionicons name="chevron-forward" size={20} color="#FFD700" />
            </View>
            <View style={styles.walletGrid}>
              <View style={styles.walletItem}>
                <Text style={styles.walletLabel}>Bonus</Text>
                <Text style={styles.walletValue}>₹{user.bonus_balance}</Text>
              </View>
              <View style={styles.walletDivider} />
              <View style={styles.walletItem}>
                <Text style={styles.walletLabel}>Withdrawable</Text>
                <Text style={[styles.walletValue, { color: '#4CAF50' }]}>₹{user.real_balance}</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Stats Grid */}
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>📊 Statistics</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <LinearGradient colors={['#2a1a3a', '#1a0a2a']} style={styles.statGradient}>
                  <Text style={styles.statEmoji}>🎰</Text>
                  <Text style={styles.statValue}>{user.total_spins}</Text>
                  <Text style={styles.statLabel}>Total Spins</Text>
                </LinearGradient>
              </View>
              <View style={styles.statCard}>
                <LinearGradient colors={['#2a1a3a', '#1a0a2a']} style={styles.statGradient}>
                  <Text style={styles.statEmoji}>🏆</Text>
                  <Text style={styles.statValue}>₹{user.total_wins.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>Total Wins</Text>
                </LinearGradient>
              </View>
              <View style={styles.statCard}>
                <LinearGradient colors={['#2a1a3a', '#1a0a2a']} style={styles.statGradient}>
                  <Text style={styles.statEmoji}>⭐</Text>
                  <Text style={styles.statValue}>₹{user.biggest_win.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>Biggest Win</Text>
                </LinearGradient>
              </View>
              <View style={styles.statCard}>
                <LinearGradient colors={['#2a1a3a', '#1a0a2a']} style={styles.statGradient}>
                  <Text style={styles.statEmoji}>🔥</Text>
                  <Text style={styles.statValue}>{user.daily_streak}</Text>
                  <Text style={styles.statLabel}>Daily Streak</Text>
                </LinearGradient>
              </View>
            </View>
          </View>

          {/* Menu Options */}
          <View style={styles.menuSection}>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/wallet')}>
              <Ionicons name="wallet" size={24} color="#4CAF50" />
              <Text style={styles.menuText}>Add Money</Text>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/leaderboard')}>
              <Ionicons name="trophy" size={24} color="#FFD700" />
              <Text style={styles.menuText}>Leaderboard</Text>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#FF4444" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>Lucky Chakra v2.0</Text>
        </ScrollView>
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
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFD700' },
  placeholder: { width: 38 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 30 },
  profileCard: {
    alignItems: 'center',
    borderRadius: 25,
    padding: 25,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  avatarContainer: {
    marginBottom: 15,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    position: 'absolute',
    fontSize: 40,
    fontWeight: 'bold',
    color: '#1a0a2a',
  },
  username: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  titleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FFD700',
    gap: 8,
  },
  titleEmoji: { fontSize: 18 },
  titleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
    letterSpacing: 1,
  },
  levelSection: {
    backgroundColor: '#2a1a3a',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DAA520',
  },
  levelBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  levelNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a0a2a',
  },
  xpBarContainer: { gap: 8 },
  xpBar: {
    height: 14,
    backgroundColor: '#1a0a2a',
    borderRadius: 7,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 7,
  },
  xpText: {
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
  walletSection: {
    backgroundColor: '#2a1a3a',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  walletGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  walletItem: { alignItems: 'center' },
  walletLabel: { fontSize: 12, color: '#888' },
  walletValue: { fontSize: 22, fontWeight: 'bold', color: '#FFD700' },
  walletDivider: { width: 1, backgroundColor: '#3a2a4a', height: '100%' },
  statsSection: { marginBottom: 15 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  statCard: {
    width: '48%',
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  statGradient: {
    padding: 15,
    alignItems: 'center',
  },
  statEmoji: { fontSize: 28, marginBottom: 8 },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
    textAlign: 'center',
  },
  menuSection: {
    backgroundColor: '#2a1a3a',
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#3a2a4a',
    gap: 15,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FF4444',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF4444',
  },
  versionText: {
    textAlign: 'center',
    color: '#555',
    fontSize: 12,
    marginTop: 20,
  },
});
