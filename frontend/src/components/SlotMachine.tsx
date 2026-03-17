import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  withRepeat,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path, G, Defs, RadialGradient, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MACHINE_WIDTH = Math.min(SCREEN_WIDTH - 30, 380);
const REEL_WIDTH = (MACHINE_WIDTH - 40) / 5;
const SYMBOL_HEIGHT = 65;

const ALL_SYMBOLS = ['coin', 'lotus', 'bell', 'elephant', 'diamond', 'chakra'];

// Premium SVG Symbol Components
const CoinSymbol = ({ size = 50 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <RadialGradient id="coinGrad" cx="50%" cy="30%" r="70%">
        <Stop offset="0%" stopColor="#FFE55C" />
        <Stop offset="50%" stopColor="#FFD700" />
        <Stop offset="100%" stopColor="#B8860B" />
      </RadialGradient>
      <SvgLinearGradient id="coinShine" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#FFF8DC" stopOpacity="0.8" />
        <Stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
      </SvgLinearGradient>
    </Defs>
    <Circle cx="50" cy="50" r="45" fill="url(#coinGrad)" stroke="#996515" strokeWidth="3" />
    <Circle cx="50" cy="50" r="35" fill="none" stroke="#996515" strokeWidth="2" />
    <Text x="50" y="60" fontSize="30" fontWeight="bold" fill="#8B4513" textAnchor="middle">₹</Text>
    <Circle cx="35" cy="35" r="15" fill="url(#coinShine)" />
  </Svg>
);

const LotusSymbol = ({ size = 50 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <RadialGradient id="lotusGrad" cx="50%" cy="50%" r="50%">
        <Stop offset="0%" stopColor="#FFB6C1" />
        <Stop offset="100%" stopColor="#FF69B4" />
      </RadialGradient>
    </Defs>
    <G transform="translate(50, 55)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
        <Path
          key={i}
          d={`M0,0 Q${10 * Math.cos((angle * Math.PI) / 180)},${-25} 0,-35 Q${-10 * Math.cos((angle * Math.PI) / 180)},${-25} 0,0`}
          fill="url(#lotusGrad)"
          transform={`rotate(${angle})`}
          stroke="#FF1493"
          strokeWidth="1"
        />
      ))}
    </G>
    <Circle cx="50" cy="55" r="10" fill="#FFD700" />
  </Svg>
);

const BellSymbol = ({ size = 50 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <SvgLinearGradient id="bellGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#FFD700" />
        <Stop offset="50%" stopColor="#FFA500" />
        <Stop offset="100%" stopColor="#B8860B" />
      </SvgLinearGradient>
    </Defs>
    <Path
      d="M50,10 C35,10 25,25 25,45 L25,60 C25,65 20,70 15,70 L85,70 C80,70 75,65 75,60 L75,45 C75,25 65,10 50,10"
      fill="url(#bellGrad)"
      stroke="#8B4513"
      strokeWidth="2"
    />
    <Circle cx="50" cy="80" r="10" fill="#FFD700" stroke="#8B4513" strokeWidth="2" />
    <Path d="M45,10 Q50,0 55,10" fill="none" stroke="#8B4513" strokeWidth="3" />
    <Path d="M35,40 Q40,35 45,40" fill="none" stroke="#FFF8DC" strokeWidth="2" opacity="0.6" />
  </Svg>
);

const ElephantSymbol = ({ size = 50 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <SvgLinearGradient id="elephantGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#A0A0A0" />
        <Stop offset="50%" stopColor="#808080" />
        <Stop offset="100%" stopColor="#606060" />
      </SvgLinearGradient>
    </Defs>
    <Circle cx="50" cy="40" r="25" fill="url(#elephantGrad)" />
    <Circle cx="30" cy="35" r="15" fill="url(#elephantGrad)" />
    <Circle cx="70" cy="35" r="15" fill="url(#elephantGrad)" />
    <Path d="M35,55 Q35,80 30,85" stroke="url(#elephantGrad)" strokeWidth="8" fill="none" strokeLinecap="round" />
    <Circle cx="42" cy="35" r="4" fill="#1a1a1a" />
    <Circle cx="58" cy="35" r="4" fill="#1a1a1a" />
    <Path d="M45,45 Q50,50 55,45" stroke="#4a4a4a" strokeWidth="2" fill="none" />
    <Circle cx="50" cy="15" r="8" fill="#FFD700" stroke="#B8860B" strokeWidth="2" />
  </Svg>
);

const DiamondSymbol = ({ size = 50 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <SvgLinearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#E0FFFF" />
        <Stop offset="30%" stopColor="#00CED1" />
        <Stop offset="70%" stopColor="#008B8B" />
        <Stop offset="100%" stopColor="#006666" />
      </SvgLinearGradient>
      <SvgLinearGradient id="diamondShine" x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
        <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </SvgLinearGradient>
    </Defs>
    <Path d="M50,10 L80,35 L50,90 L20,35 Z" fill="url(#diamondGrad)" stroke="#008B8B" strokeWidth="2" />
    <Path d="M20,35 L50,35 L50,10" fill="url(#diamondShine)" />
    <Path d="M50,35 L80,35 L50,10" fill="#00CED1" opacity="0.5" />
    <Path d="M20,35 L50,90 L50,35" fill="#006666" opacity="0.3" />
  </Svg>
);

const ChakraSymbol = ({ size = 50 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <RadialGradient id="chakraGrad" cx="50%" cy="50%" r="50%">
        <Stop offset="0%" stopColor="#FFD700" />
        <Stop offset="50%" stopColor="#FF8C00" />
        <Stop offset="100%" stopColor="#FF4500" />
      </RadialGradient>
      <SvgLinearGradient id="chakraGlow" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#FFFF00" stopOpacity="0.8" />
        <Stop offset="100%" stopColor="#FF4500" stopOpacity="0.3" />
      </SvgLinearGradient>
    </Defs>
    <Circle cx="50" cy="50" r="40" fill="url(#chakraGrad)" />
    <Circle cx="50" cy="50" r="15" fill="#1a0a2a" />
    <Circle cx="50" cy="50" r="10" fill="#FFD700" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
      <G key={i} transform={`rotate(${angle}, 50, 50)`}>
        <Path d="M50,10 L55,25 L50,20 L45,25 Z" fill="#FFD700" />
      </G>
    ))}
    <Circle cx="50" cy="50" r="42" fill="none" stroke="url(#chakraGlow)" strokeWidth="4" />
  </Svg>
);

const SymbolComponent = ({ symbol, size = 50 }: { symbol: string; size?: number }) => {
  switch (symbol) {
    case 'coin':
      return <CoinSymbol size={size} />;
    case 'lotus':
      return <LotusSymbol size={size} />;
    case 'bell':
      return <BellSymbol size={size} />;
    case 'elephant':
      return <ElephantSymbol size={size} />;
    case 'diamond':
      return <DiamondSymbol size={size} />;
    case 'chakra':
      return <ChakraSymbol size={size} />;
    default:
      return <CoinSymbol size={size} />;
  }
};

interface SlotMachineProps {
  reels: string[][] | null;
  isSpinning: boolean;
  onSpinComplete?: () => void;
}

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
  const [displaySymbols, setDisplaySymbols] = useState<string[]>(symbols);
  const [showFinal, setShowFinal] = useState(true);

  const generateRandomSymbols = useCallback(() => {
    const random: string[] = [];
    for (let i = 0; i < 15; i++) {
      random.push(ALL_SYMBOLS[Math.floor(Math.random() * ALL_SYMBOLS.length)]);
    }
    return random;
  }, []);

  useEffect(() => {
    if (isSpinning) {
      setShowFinal(false);
      const spinSymbols = generateRandomSymbols();
      setDisplaySymbols(spinSymbols);

      translateY.value = 0;
      translateY.value = withSequence(
        withTiming(-SYMBOL_HEIGHT * 12, {
          duration: 800 + index * 200,
          easing: Easing.in(Easing.quad),
        }),
        withSpring(0, {
          damping: 12,
          stiffness: 90,
        })
      );

      setTimeout(() => {
        setDisplaySymbols(symbols);
        setShowFinal(true);
        runOnJS(onReelStop)();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }, 1000 + index * 200);
    }
  }, [isSpinning, symbols]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value % (SYMBOL_HEIGHT * 5) }],
  }));

  return (
    <View style={styles.reelContainer}>
      <LinearGradient
        colors={['#1a0a2a', '#2a1540', '#1a0a2a']}
        style={styles.reelBackground}
      >
        <View style={styles.reelMask}>
          <Animated.View style={[styles.reelStrip, animatedStyle]}>
            {displaySymbols.map((symbol, idx) => (
              <View key={`${idx}-${symbol}`} style={styles.symbolContainer}>
                <SymbolComponent symbol={symbol} size={45} />
              </View>
            ))}
          </Animated.View>
        </View>
      </LinearGradient>
      <View style={styles.reelFrame} pointerEvents="none" />
    </View>
  );
};

export default function SlotMachine({ reels, isSpinning, onSpinComplete }: SlotMachineProps) {
  const [reelsStopped, setReelsStopped] = useState(0);
  const glowOpacity = useSharedValue(0.5);
  const frameGlow = useSharedValue(0);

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
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 200 }),
          withTiming(0.5, { duration: 200 })
        ),
        -1,
        true
      );
      frameGlow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 300 }),
          withTiming(0.3, { duration: 300 })
        ),
        -1,
        true
      );
    } else {
      glowOpacity.value = withTiming(0.5);
      frameGlow.value = withTiming(0);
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

  const frameGlowStyle = useAnimatedStyle(() => ({
    shadowOpacity: frameGlow.value,
  }));

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <LinearGradient
        colors={['#FFD700', '#FFA500', '#FF8C00']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <Text style={styles.headerText}>✦ LUCKY CHAKRA ✦</Text>
      </LinearGradient>

      {/* Main Machine Frame */}
      <View style={styles.machineFrame}>
        <Animated.View style={[styles.glowBorder, glowStyle]} />

        <LinearGradient
          colors={['#3a1a5a', '#2a1040', '#1a0a2a', '#2a1040', '#3a1a5a']}
          style={styles.machineBody}
        >
          {/* Decorative corners */}
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />

          {/* Payline indicators */}
          <View style={styles.paylineLeft}>
            <View style={styles.paylineDot} />
            <View style={styles.paylineDot} />
            <View style={styles.paylineDot} />
          </View>

          {/* Reels Container */}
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

          {/* Payline indicators right */}
          <View style={styles.paylineRight}>
            <View style={styles.paylineDot} />
            <View style={styles.paylineDot} />
            <View style={styles.paylineDot} />
          </View>

          {/* Center payline */}
          <View style={styles.centerPayline} />
        </LinearGradient>
      </View>

      {/* Decorative gems */}
      <View style={styles.gemsRow}>
        <DiamondSymbol size={30} />
        <LotusSymbol size={30} />
        <ChakraSymbol size={35} />
        <LotusSymbol size={30} />
        <DiamondSymbol size={30} />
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
    paddingHorizontal: 35,
    paddingVertical: 10,
    borderRadius: 25,
    marginBottom: 15,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a0a2a',
    letterSpacing: 3,
    textShadowColor: '#FFF',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  machineFrame: {
    borderRadius: 20,
    overflow: 'visible',
    position: 'relative',
  },
  glowBorder: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 25,
    elevation: 15,
  },
  machineBody: {
    padding: 12,
    borderRadius: 20,
    borderWidth: 4,
    borderColor: '#8B4513',
    width: MACHINE_WIDTH,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    backgroundColor: '#FFD700',
    borderRadius: 10,
  },
  cornerTL: { top: -5, left: -5 },
  cornerTR: { top: -5, right: -5 },
  cornerBL: { bottom: -5, left: -5 },
  cornerBR: { bottom: -5, right: -5 },
  reelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
  },
  reelContainer: {
    width: REEL_WIDTH,
    height: SYMBOL_HEIGHT * 3,
    overflow: 'hidden',
    borderRadius: 8,
    position: 'relative',
  },
  reelBackground: {
    flex: 1,
    borderRadius: 8,
  },
  reelMask: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 6,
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
    borderRadius: 8,
  },
  symbolContainer: {
    width: REEL_WIDTH - 4,
    height: SYMBOL_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paylineLeft: {
    position: 'absolute',
    left: 5,
    top: 0,
    bottom: 0,
    justifyContent: 'space-around',
    paddingVertical: 20,
  },
  paylineRight: {
    position: 'absolute',
    right: 5,
    top: 0,
    bottom: 0,
    justifyContent: 'space-around',
    paddingVertical: 20,
  },
  paylineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF4500',
    shadowColor: '#FF4500',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
  centerPayline: {
    position: 'absolute',
    left: 20,
    right: 20,
    top: SYMBOL_HEIGHT + 10,
    height: SYMBOL_HEIGHT,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#FF4500',
    opacity: 0.5,
  },
  gemsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginTop: 15,
  },
});
