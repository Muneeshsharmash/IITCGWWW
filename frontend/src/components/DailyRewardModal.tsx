import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface DailyRewardModalProps {
  visible: boolean;
  onClose: () => void;
  onClaim: () => void;
  canClaim: boolean;
  streakDay: number;
  rewardAmount: number;
  timeUntilNext: number;
}

export default function DailyRewardModal({
  visible,
  onClose,
  onClaim,
  canClaim,
  streakDay,
  rewardAmount,
  timeUntilNext,
}: DailyRewardModalProps) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0.5);

  useEffect(() => {
    if (visible) {
      scale.value = withRepeat(
        withTiming(1.05, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
      glow.value = withRepeat(
        withTiming(1, { duration: 1500 }),
        -1,
        true
      );
    }
  }, [visible]);

  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const handleClaim = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClaim();
  };

  const streakDays = [1, 2, 3, 4, 5, 6, 7];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <LinearGradient
            colors={['#2a1a3a', '#1a0a2a']}
            style={styles.content}
          >
            {/* Close button */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={28} color="#FFD700" />
            </TouchableOpacity>

            {/* Title */}
            <Text style={styles.title}>🎁 Daily Reward 🎁</Text>

            {/* Treasure chest */}
            <Animated.View style={[styles.chestContainer, chestStyle]}>
              <Animated.View style={[styles.chestGlow, glowStyle]} />
              <Text style={styles.chestEmoji}>🎁</Text>
            </Animated.View>

            {/* Streak indicator */}
            <View style={styles.streakContainer}>
              <Text style={styles.streakLabel}>Daily Streak</Text>
              <View style={styles.streakDays}>
                {streakDays.map((day) => (
                  <View
                    key={day}
                    style={[
                      styles.streakDay,
                      day <= streakDay && styles.streakDayCompleted,
                      day === streakDay && styles.streakDayCurrent,
                    ]}
                  >
                    <Text
                      style={[
                        styles.streakDayText,
                        day <= streakDay && styles.streakDayTextCompleted,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Reward info */}
            <View style={styles.rewardInfo}>
              <Text style={styles.rewardLabel}>Today's Reward</Text>
              <View style={styles.rewardAmount}>
                <Text style={styles.coinEmoji}>🪙</Text>
                <Text style={styles.rewardValue}>{rewardAmount.toLocaleString()}</Text>
              </View>
            </View>

            {/* Claim button or timer */}
            {canClaim ? (
              <TouchableOpacity style={styles.claimButton} onPress={handleClaim}>
                <LinearGradient
                  colors={['#FFD700', '#FFA500']}
                  style={styles.claimGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.claimText}>CLAIM REWARD</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <View style={styles.timerContainer}>
                <Text style={styles.timerLabel}>Next reward in</Text>
                <Text style={styles.timerValue}>{formatTime(timeUntilNext)}</Text>
              </View>
            )}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  content: {
    padding: 25,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 20,
    letterSpacing: 1,
  },
  chestContainer: {
    marginVertical: 20,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chestGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 40,
  },
  chestEmoji: {
    fontSize: 80,
  },
  streakContainer: {
    width: '100%',
    marginBottom: 20,
  },
  streakLabel: {
    fontSize: 14,
    color: '#DAA520',
    textAlign: 'center',
    marginBottom: 10,
  },
  streakDays: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  streakDay: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1a0a2a',
    borderWidth: 2,
    borderColor: '#3a2a4a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  streakDayCompleted: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
  },
  streakDayCurrent: {
    borderColor: '#FF4500',
    borderWidth: 3,
  },
  streakDayText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  streakDayTextCompleted: {
    color: '#1a0a2a',
  },
  rewardInfo: {
    alignItems: 'center',
    marginBottom: 25,
  },
  rewardLabel: {
    fontSize: 14,
    color: '#DAA520',
    marginBottom: 5,
  },
  rewardAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coinEmoji: {
    fontSize: 28,
  },
  rewardValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  claimButton: {
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
  },
  claimGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  claimText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a0a2a',
    letterSpacing: 2,
  },
  timerContainer: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  timerLabel: {
    fontSize: 14,
    color: '#888',
  },
  timerValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
});
