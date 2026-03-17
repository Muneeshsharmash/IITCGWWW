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

import { useGameStore } from '../src/store/gameStore';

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
    if (user.level >= 50) return 'Chakra Master';
    if (user.level >= 30) return 'Maharaja';
    if (user.level >= 20) return 'Warrior';
    if (user.level >= 10) return 'Spinner';
    return 'Beginner';
  };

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
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#FFD700', '#FFA500']}
                style={styles.avatarGradient}
              >
                <Text style={styles.avatarText}>
                  {user.username.charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
            </View>
            <Text style={styles.username}>{user.username}</Text>
            <View style={styles.titleBadge}>
              <Text style={styles.titleText}>{getTitle()}</Text>
            </View>
          </View>

          {/* Level Section */}
          <View style={styles.levelSection}>
            <View style={styles.levelHeader}>
              <Text style={styles.sectionTitle}>Level Progress</Text>
              <View style={styles.levelBadge}>
                <Text style={styles.levelNumber}>LVL {user.level}</Text>
              </View>
            </View>
            <View style={styles.xpBarContainer}>
              <View style={styles.xpBar}>
                <LinearGradient
                  colors={['#FFD700', '#FFA500']}
                  style={[styles.xpFill, { width: `${user.xp % 100}%` }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={styles.xpText}>{user.xp} XP</Text>
            </View>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Statistics</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statEmoji}>🪙</Text>
                <Text style={styles.statValue}>{user.coins.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Coins</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statEmoji}>🎰</Text>
                <Text style={styles.statValue}>{user.total_spins}</Text>
                <Text style={styles.statLabel}>Total Spins</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statEmoji}>🏆</Text>
                <Text style={styles.statValue}>{user.total_wins.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Total Wins</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statEmoji}>⭐</Text>
                <Text style={styles.statValue}>{user.biggest_win.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Biggest Win</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statEmoji}>🔥</Text>
                <Text style={styles.statValue}>{user.daily_streak}</Text>
                <Text style={styles.statLabel}>Daily Streak</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statEmoji}>💎</Text>
                <Text style={styles.statValue}>{user.gems}</Text>
                <Text style={styles.statLabel}>Gems</Text>
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#FF4444" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  placeholder: {
    width: 38,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: '#2a1a3a',
    borderRadius: 25,
    padding: 30,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#3a2a4a',
  },
  avatarContainer: {
    marginBottom: 15,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  avatarGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1a0a2a',
  },
  username: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  titleBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  titleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
    letterSpacing: 2,
  },
  levelSection: {
    backgroundColor: '#2a1a3a',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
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
    fontSize: 16,
    fontWeight: '600',
    color: '#DAA520',
  },
  levelBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  levelNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a0a2a',
  },
  xpBarContainer: {
    gap: 8,
  },
  xpBar: {
    height: 12,
    backgroundColor: '#1a0a2a',
    borderRadius: 6,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 6,
  },
  xpText: {
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
  statsSection: {
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 15,
  },
  statCard: {
    width: '31%',
    backgroundColor: '#2a1a3a',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
    marginTop: 4,
    textAlign: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#FF4444',
    marginTop: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF4444',
  },
});
