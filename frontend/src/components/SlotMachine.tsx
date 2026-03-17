import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  Easing,
  runOnJS,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MACHINE_WIDTH = Math.min(SCREEN_WIDTH - 40, 380);
const REEL_WIDTH = (MACHINE_WIDTH - 50) / 5;
const SYMBOL_HEIGHT = 60;

const SYMBOLS: Record<string, { emoji: string; color: string }> = {
  coin: { emoji: '🪙', color: '#FFD700' },
  lotus: { emoji: '🪷', color: '#FF69B4' },
  bell: { emoji: '🔔', color: '#DAA520' },
  elephant: { emoji: '🐘', color: '#808080' },
  diamond: { emoji: '💎', color: '#00CED1' },
  chakra: { emoji: '☸️', color: '#FF4500' },
};

const ALL_SYMBOLS = Object.keys(SYMBOLS);

interface SlotMachineProps {
  reels: string[][] | null;
  isSpinning: boolean;
  onSpinComplete?: () => void;
}

const Symbol = ({ symbol, scale = 1 }: { symbol: string; scale?: number }) => {
  const symbolData = SYMBOLS[symbol] || SYMBOLS.coin;
  return (
    <View style={[styles.symbolContainer, { transform: [{ scale }] }]}>
      <Text style={styles.symbolEmoji}>{symbolData.emoji}</Text>
    </View>
  );
};

const Reel = ({
  index,
  symbols,
  isSpinning,
  onReelStop,
}: {
  index: number;
  symbols: string[];
  isSpinning: boolean;
  onReelStop: () => void;
}) => {
  const translateY = useSharedValue(0);
  const [displaySymbols, setDisplaySymbols] = useState<string[]>([]);
  const [finalSymbols, setFinalSymbols] = useState<string[]>(symbols);

  // Generate random symbols for spinning animation
  const generateRandomSymbols = useCallback(() => {
    const random: string[] = [];
    for (let i = 0; i < 20; i++) {
      random.push(ALL_SYMBOLS[Math.floor(Math.random() * ALL_SYMBOLS.length)]);
    }
    return random;
  }, []);

  useEffect(() => {
    if (isSpinning) {
      // Start spinning animation
      const spinSymbols = generateRandomSymbols();
      setDisplaySymbols(spinSymbols);

      translateY.value = 0;
      translateY.value = withSequence(
        // Spin fast
        withTiming(-SYMBOL_HEIGHT * 15, {
          duration: 1000 + index * 300,
          easing: Easing.linear,
        }),
        // Bounce at the end
        withSpring(0, {
          damping: 15,
          stiffness: 100,
        })
      );

      // Schedule reel stop
      setTimeout(() => {
        setFinalSymbols(symbols);
        runOnJS(onReelStop)();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }, 1200 + index * 300);
    }
  }, [isSpinning, symbols]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value % (SYMBOL_HEIGHT * 6) }],
  }));

  const symbolsToRender = isSpinning ? displaySymbols : finalSymbols;

  return (
    <View style={styles.reelContainer}>
      <LinearGradient
        colors={['rgba(20,10,30,0.9)', 'rgba(40,20,60,0.6)', 'rgba(20,10,30,0.9)']}
        style={styles.reelGradient}
      >
        <View style={styles.reelMask}>
          <Animated.View style={[styles.reelStrip, animatedStyle]}>
            {symbolsToRender.map((symbol, idx) => (
              <Symbol key={`${idx}-${symbol}`} symbol={symbol} />
            ))}
          </Animated.View>
        </View>
      </LinearGradient>
      {/* Golden frame */}
      <View style={styles.reelFrame} pointerEvents="none" />
    </View>
  );
};

export default function SlotMachine({ reels, isSpinning, onSpinComplete }: SlotMachineProps) {
  const [reelsStopped, setReelsStopped] = useState(0);
  const glowOpacity = useSharedValue(0.5);

  // Default reels if none provided
  const displayReels = reels || [
    ['coin', 'lotus', 'bell'],
    ['elephant', 'coin', 'lotus'],
    ['diamond', 'bell', 'coin'],
    ['lotus', 'chakra', 'elephant'],
    ['coin', 'diamond', 'bell'],
  ];

  useEffect(() => {
    if (isSpinning) {
      setReelsStopped(0);
      // Pulsing glow during spin
      glowOpacity.value = withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(0.5, { duration: 300 })
      );
    }
  }, [isSpinning]);

  const handleReelStop = useCallback(() => {
    setReelsStopped((prev) => {
      const newCount = prev + 1;
      if (newCount >= 5) {
        onSpinComplete?.();
      }
      return newCount;
    });
  }, [onSpinComplete]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <View style={styles.container}>
      {/* Decorative top */}
      <View style={styles.header}>
        <Text style={styles.headerText}>☸️ LUCKY CHAKRA ☸️</Text>
      </View>

      {/* Slot machine frame */}
      <View style={styles.machineFrame}>
        {/* Animated glow border */}
        <Animated.View style={[styles.glowBorder, glowStyle]} />

        <LinearGradient
          colors={['#2a1a3a', '#1a0a2a', '#2a1a3a']}
          style={styles.machineBody}
        >
          {/* Payline indicator */}
          <View style={styles.paylineIndicator}>
            <View style={styles.payline} />
          </View>

          {/* Reels */}
          <View style={styles.reelsContainer}>
            {displayReels.map((reelSymbols, index) => (
              <Reel
                key={index}
                index={index}
                symbols={reelSymbols}
                isSpinning={isSpinning}
                onReelStop={handleReelStop}
              />
            ))}
          </View>
        </LinearGradient>
      </View>

      {/* Decorative bottom */}
      <View style={styles.footer}>
        <View style={styles.footerGems}>
          <Text style={styles.gemText}>💎</Text>
          <Text style={styles.gemText}>🪷</Text>
          <Text style={styles.gemText}>💎</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  header: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 30,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 10,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a0a2a',
    letterSpacing: 2,
  },
  machineFrame: {
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  glowBorder: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 23,
    borderWidth: 3,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 10,
  },
  machineBody: {
    padding: 10,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#8B4513',
    width: MACHINE_WIDTH,
  },
  reelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  reelContainer: {
    width: REEL_WIDTH,
    height: SYMBOL_HEIGHT * 3,
    overflow: 'hidden',
    borderRadius: 10,
    position: 'relative',
  },
  reelGradient: {
    flex: 1,
    padding: 2,
  },
  reelMask: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: '#0a0515',
  },
  reelStrip: {
    alignItems: 'center',
  },
  reelFrame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: '#DAA520',
    borderRadius: 10,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  symbolContainer: {
    width: REEL_WIDTH - 6,
    height: SYMBOL_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbolEmoji: {
    fontSize: 32,
  },
  paylineIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: SYMBOL_HEIGHT + 12,
    height: SYMBOL_HEIGHT,
    justifyContent: 'center',
    zIndex: 10,
  },
  payline: {
    height: 3,
    backgroundColor: '#FF4500',
    shadowColor: '#FF4500',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  footer: {
    marginTop: 10,
  },
  footerGems: {
    flexDirection: 'row',
    gap: 20,
  },
  gemText: {
    fontSize: 24,
  },
});
