import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, Path, G, Defs, RadialGradient, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';
import { useGameStore } from '../src/store/gameStore';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Premium Chakra SVG Component
const ChakraLogo = ({ size = 120 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <RadialGradient id="chakraGradient" cx="50%" cy="50%" r="50%">
        <Stop offset="0%" stopColor="#FFD700" />
        <Stop offset="50%" stopColor="#FF8C00" />
        <Stop offset="100%" stopColor="#FF4500" />
      </RadialGradient>
      <SvgLinearGradient id="spokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#FFD700" />
        <Stop offset="100%" stopColor="#FF8C00" />
      </SvgLinearGradient>
    </Defs>
    <Circle cx="50" cy="50" r="45" fill="url(#chakraGradient)" />
    <Circle cx="50" cy="50" r="38" fill="none" stroke="#1a0a2a" strokeWidth="3" />
    <Circle cx="50" cy="50" r="15" fill="#1a0a2a" />
    <Circle cx="50" cy="50" r="10" fill="#FFD700" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
      <G key={i} transform={`rotate(${angle}, 50, 50)`}>
        <Path d="M50,5 L55,20 L50,15 L45,20 Z" fill="url(#spokeGradient)" />
      </G>
    ))}
    <Circle cx="50" cy="50" r="47" fill="none" stroke="#FFD700" strokeWidth="2" opacity="0.5" />
  </Svg>
);

export default function LoginScreen() {
  const router = useRouter();
  const { user, isLoading, error, login, register, loadUser, clearError } = useGameStore();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const chakraRotation = useSharedValue(0);
  const glowOpacity = useSharedValue(0.5);
  const titleScale = useSharedValue(1);

  useEffect(() => {
    // Animate chakra rotation
    chakraRotation.value = withRepeat(
      withTiming(360, { duration: 10000, easing: Easing.linear }),
      -1,
      false
    );

    // Animate glow
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.5, { duration: 1500 })
      ),
      -1,
      true
    );

    // Title pulse
    titleScale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Check for existing user
    loadUser();
  }, []);

  useEffect(() => {
    if (user) {
      router.replace('/game');
    }
  }, [user]);

  const chakraStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${chakraRotation.value}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: titleScale.value }],
  }));

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearError();

    const success = isLoginMode
      ? await login(username.trim(), password)
      : await register(username.trim(), password);

    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/game');
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const toggleMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsLoginMode(!isLoginMode);
    clearError();
  };

  return (
    <LinearGradient colors={['#1a0a2a', '#0a0515', '#1a0a2a']} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Animated background glow */}
        <Animated.View style={[styles.backgroundGlow, glowStyle]} />

        {/* Animated Chakra */}
        <Animated.View style={[styles.chakraContainer, chakraStyle]}>
          <ChakraLogo size={120} />
        </Animated.View>

        {/* Title */}
        <Animated.View style={[styles.titleContainer, titleStyle]}>
          <Text style={styles.titleMain}>LUCKY CHAKRA</Text>
          <Text style={styles.titleSub}>Royal Spin of India</Text>
        </Animated.View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>
              {isLoginMode ? 'Welcome Back!' : 'Join the Royal Court'}
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter username"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter password"
              placeholderTextColor="#666"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!isLoading}
            />
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.submitGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {isLoading ? (
                <ActivityIndicator color="#1a0a2a" />
              ) : (
                <Text style={styles.submitText}>
                  {isLoginMode ? 'ENTER THE PALACE' : 'CREATE ACCOUNT'}
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.toggleButton} onPress={toggleMode}>
            <Text style={styles.toggleText}>
              {isLoginMode
                ? "New player? Create an account"
                : 'Already have an account? Login'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Decorative elements */}
        <View style={styles.decorativeBottom}>
          <Text style={styles.decorativeEmoji}>🪷 💎 🪷</Text>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  backgroundGlow: {
    position: 'absolute',
    top: '20%',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#FFD700',
    opacity: 0.1,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 100,
  },
  chakraContainer: {
    marginBottom: 20,
  },
  chakraEmoji: {
    fontSize: 80,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  titleMain: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFD700',
    letterSpacing: 4,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleSub: {
    fontSize: 16,
    color: '#DAA520',
    letterSpacing: 6,
    marginTop: 5,
  },
  formContainer: {
    width: '100%',
    maxWidth: 350,
    backgroundColor: 'rgba(26, 10, 42, 0.9)',
    borderRadius: 25,
    padding: 25,
    borderWidth: 2,
    borderColor: '#3a2a4a',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFD700',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#DAA520',
    marginBottom: 8,
    marginLeft: 5,
  },
  input: {
    backgroundColor: '#0a0515',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#3a2a4a',
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ff4444',
  },
  errorText: {
    color: '#ff4444',
    fontSize: 14,
    textAlign: 'center',
  },
  submitButton: {
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 10,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a0a2a',
    letterSpacing: 2,
  },
  toggleButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  toggleText: {
    color: '#DAA520',
    fontSize: 14,
  },
  decorativeBottom: {
    position: 'absolute',
    bottom: 40,
  },
  decorativeEmoji: {
    fontSize: 24,
    letterSpacing: 15,
  },
});
