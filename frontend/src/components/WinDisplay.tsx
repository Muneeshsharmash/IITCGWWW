import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface WinDisplayProps {
  amount: number;
  visible: boolean;
  isJackpot?: boolean;
  onComplete?: () => void;
}

export default function WinDisplay({ amount, visible, isJackpot = false, onComplete }: WinDisplayProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);
  const coinY = useSharedValue(50);

  useEffect(() => {
    if (visible && amount > 0) {
      // Trigger haptic feedback
      if (isJackpot) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }

      // Animate in
      scale.value = withSequence(
        withSpring(1.2, { damping: 8, stiffness: 100 }),
        withSpring(1, { damping: 15 })
      );
      opacity.value = withTiming(1, { duration: 200 });
      rotation.value = withSequence(
        withTiming(-5, { duration: 100 }),
        withRepeat(withTiming(5, { duration: 200 }), 3, true),
        withTiming(0, { duration: 100 })
      );
      coinY.value = withSequence(
        withTiming(0, { duration: 300, easing: Easing.out(Easing.back(2)) }),
        withTiming(50, { duration: 300, easing: Easing.in(Easing.quad) })
      );

      // Auto hide after delay
      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 300 });
        scale.value = withTiming(0.5, { duration: 300 });
        onComplete?.();
      }, 2500);

      return () => clearTimeout(timer);
    } else {
      scale.value = 0;
      opacity.value = 0;
    }
  }, [visible, amount]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotateZ: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  const coinStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: coinY.value }],
  }));

  if (!visible || amount <= 0) return null;

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.container, containerStyle]}>
        <View style={[styles.winBox, isJackpot && styles.jackpotBox]}>
          <Text style={styles.winLabel}>
            {isJackpot ? '🎊 JACKPOT! 🎊' : '✨ YOU WIN! ✨'}
          </Text>
          <Animated.View style={coinStyle}>
            <Text style={styles.coinEmoji}>🪙</Text>
          </Animated.View>
          <Text style={[styles.winAmount, isJackpot && styles.jackpotAmount]}>
            +{amount.toLocaleString()}
          </Text>
          <Text style={styles.coinsText}>COINS</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 100,
  },
  container: {
    alignItems: 'center',
  },
  winBox: {
    backgroundColor: '#1a0a2a',
    borderRadius: 25,
    padding: 30,
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 20,
    minWidth: 250,
  },
  jackpotBox: {
    borderColor: '#FF4500',
    shadowColor: '#FF4500',
  },
  winLabel: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
    letterSpacing: 2,
  },
  coinEmoji: {
    fontSize: 60,
  },
  winAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFD700',
    marginTop: 10,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  jackpotAmount: {
    color: '#FF4500',
    textShadowColor: '#FF4500',
  },
  coinsText: {
    fontSize: 16,
    color: '#DAA520',
    fontWeight: '600',
    letterSpacing: 4,
  },
});
