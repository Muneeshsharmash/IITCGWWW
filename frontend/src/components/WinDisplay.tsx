import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
  withRepeat,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface WinDisplayProps {
  amount: number;
  visible: boolean;
  winType: string; // "small", "medium", "big", "mega", "jackpot"
  onComplete?: () => void;
}

const Particle = ({ delay, startX, startY }: { delay: number; startX: number; startY: number }) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    const targetX = (Math.random() - 0.5) * 200;
    const targetY = (Math.random() - 0.5) * 200 - 100;

    scale.value = withDelay(delay, withSpring(1, { damping: 5 }));
    translateX.value = withDelay(delay, withTiming(targetX, { duration: 1500, easing: Easing.out(Easing.quad) }));
    translateY.value = withDelay(delay, withTiming(targetY, { duration: 1500, easing: Easing.out(Easing.quad) }));
    rotation.value = withDelay(delay, withTiming(360 * (Math.random() > 0.5 ? 1 : -1), { duration: 1500 }));
    opacity.value = withDelay(delay + 800, withTiming(0, { duration: 700 }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  const emojis = ['✨', '⭐', '💫', '🌟', '💎', '🪙', '🎉'];
  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

  return (
    <Animated.View style={[styles.particle, { left: startX, top: startY }, animatedStyle]}>
      <Text style={styles.particleText}>{randomEmoji}</Text>
    </Animated.View>
  );
};

const CoinRain = () => {
  const coins = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * SCREEN_WIDTH,
    delay: Math.random() * 500,
  }));

  return (
    <>
      {coins.map((coin) => (
        <FallingCoin key={coin.id} startX={coin.x} delay={coin.delay} />
      ))}
    </>
  );
};

const FallingCoin = ({ startX, delay }: { startX: number; delay: number }) => {
  const translateY = useSharedValue(-50);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withTiming(SCREEN_HEIGHT + 100, { duration: 2000 + Math.random() * 1000, easing: Easing.in(Easing.quad) })
    );
    rotation.value = withDelay(
      delay,
      withRepeat(withTiming(360, { duration: 500 }), -1, false)
    );
    opacity.value = withDelay(delay + 1500, withTiming(0, { duration: 500 }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { rotate: `${rotation.value}deg` }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.fallingCoin, { left: startX }, animatedStyle]}>
      <Text style={styles.coinText}>🪙</Text>
    </Animated.View>
  );
};

export default function WinDisplay({ amount, visible, winType, onComplete }: WinDisplayProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);
  const glowScale = useSharedValue(1);

  const isJackpot = winType === 'jackpot';
  const isMega = winType === 'mega';
  const isBig = winType === 'big';

  useEffect(() => {
    if (visible && amount > 0) {
      // Haptic feedback based on win type
      if (isJackpot) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 200);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 400);
      } else if (isMega || isBig) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }

      // Entrance animation
      scale.value = withSequence(
        withSpring(1.3, { damping: 6, stiffness: 100 }),
        withSpring(1, { damping: 10 })
      );
      opacity.value = withTiming(1, { duration: 200 });
      
      // Shake animation for big wins
      if (isBig || isMega || isJackpot) {
        rotation.value = withSequence(
          withTiming(-5, { duration: 50 }),
          withRepeat(withTiming(5, { duration: 100 }), 4, true),
          withTiming(0, { duration: 50 })
        );
      }

      // Pulsing glow
      glowScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 400 }),
          withTiming(1, { duration: 400 })
        ),
        -1,
        true
      );

      // Auto hide
      const hideDelay = isJackpot ? 4000 : isMega ? 3500 : isBig ? 3000 : 2500;
      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 400 });
        scale.value = withTiming(0.5, { duration: 400 });
        setTimeout(() => {
          onComplete?.();
        }, 400);
      }, hideDelay);

      return () => clearTimeout(timer);
    } else {
      scale.value = 0;
      opacity.value = 0;
    }
  }, [visible, amount, winType]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
    opacity: opacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
  }));

  if (!visible || amount <= 0) return null;

  const getWinLabel = () => {
    switch (winType) {
      case 'jackpot':
        return '🎰 JACKPOT! 🎰';
      case 'mega':
        return '🔥 MEGA WIN! 🔥';
      case 'big':
        return '⭐ BIG WIN! ⭐';
      case 'medium':
        return '✨ NICE WIN! ✨';
      default:
        return '💰 YOU WIN! 💰';
    }
  };

  const getGradientColors = (): [string, string, string] => {
    switch (winType) {
      case 'jackpot':
        return ['#FF0000', '#FF4500', '#FF6347'];
      case 'mega':
        return ['#9400D3', '#8A2BE2', '#9932CC'];
      case 'big':
        return ['#FFD700', '#FFA500', '#FF8C00'];
      default:
        return ['#4CAF50', '#45a049', '#3d8b40'];
    }
  };

  const particles = Array.from({ length: isBig || isMega || isJackpot ? 30 : 15 }, (_, i) => ({
    id: i,
    delay: i * 30,
    x: SCREEN_WIDTH / 2,
    y: SCREEN_HEIGHT / 2,
  }));

  return (
    <View style={styles.overlay}>
      {/* Coin rain for big wins */}
      {(isBig || isMega || isJackpot) && <CoinRain />}

      {/* Particles */}
      {particles.map((p) => (
        <Particle key={p.id} delay={p.delay} startX={p.x} startY={p.y} />
      ))}

      <Animated.View style={[styles.container, containerStyle]}>
        {/* Glow effect */}
        <Animated.View style={[styles.glow, glowStyle]}>
          <LinearGradient
            colors={['transparent', ...getGradientColors(), 'transparent']}
            style={styles.glowGradient}
          />
        </Animated.View>

        <LinearGradient colors={['#2a1a4a', '#1a0a2a', '#2a1a4a']} style={styles.winBox}>
          {/* Border glow */}
          <View style={[styles.borderGlow, { borderColor: getGradientColors()[0] }]} />

          <Text style={styles.winLabel}>{getWinLabel()}</Text>

          <View style={styles.amountContainer}>
            <Text style={styles.rupeeSymbol}>₹</Text>
            <Text style={[styles.winAmount, { color: getGradientColors()[0] }]}>
              {amount.toLocaleString()}
            </Text>
          </View>

          <LinearGradient
            colors={getGradientColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.divider}
          />

          <Text style={styles.subText}>
            {isJackpot ? 'CONGRATULATIONS!' : 'Added to your balance'}
          </Text>
        </LinearGradient>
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
    backgroundColor: 'rgba(0,0,0,0.85)',
    zIndex: 100,
  },
  container: {
    alignItems: 'center',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    width: 350,
    height: 350,
    borderRadius: 175,
    opacity: 0.5,
  },
  glowGradient: {
    flex: 1,
    borderRadius: 175,
  },
  winBox: {
    borderRadius: 30,
    padding: 35,
    alignItems: 'center',
    minWidth: 300,
    position: 'relative',
    overflow: 'hidden',
  },
  borderGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 30,
    borderWidth: 4,
  },
  winLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 15,
    letterSpacing: 2,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  rupeeSymbol: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFD700',
    marginRight: 5,
    marginTop: 5,
  },
  winAmount: {
    fontSize: 56,
    fontWeight: 'bold',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  divider: {
    width: '80%',
    height: 4,
    borderRadius: 2,
    marginVertical: 15,
  },
  subText: {
    fontSize: 14,
    color: '#888',
    letterSpacing: 1,
  },
  particle: {
    position: 'absolute',
  },
  particleText: {
    fontSize: 24,
  },
  fallingCoin: {
    position: 'absolute',
    top: 0,
  },
  coinText: {
    fontSize: 30,
  },
});
