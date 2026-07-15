import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  Animated,
  Easing,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from './screens/HomeScreen';
import BookScreen from './screens/BookScreen';
import BookingsScreen from './screens/BookingsScreen';
import AuthScreen from './screens/AuthScreen';
import ProfileScreen from './screens/ProfileScreen';
import BottomTabBar from './components/BottomTabBar';
import Logo from './components/Logo';
import { colors, spacing, typography, shadows, radius } from './constants/theme';
import { onAuthStateChange } from './lib/auth';

const SPLASH_DURATION = 5000;
const LOADING_MESSAGES = [
  'Initializing...',
  'Finding spots near you...',
  'Loading parking zones...',
  'Almost ready...',
];

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);
  const [bookings, setBookings] = useState([]);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastAnim] = useState(new Animated.Value(0));
  const [showLoginSuccessModal, setShowLoginSuccessModal] = useState(false);

  // Track whether the initial session check has completed.
  // This lets us distinguish "restored session on app launch" from "fresh manual login".
  const hasInitialSessionLoaded = useRef(false);

  // Splash animations
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const msgOpacity = useRef(new Animated.Value(0)).current;
  const splashOpacity = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Auth listener — runs once on mount
  useEffect(() => {
    // Listen for auth changes (login, logout, token refresh).
    // This also fires immediately with the current session if one exists,
    // so we don't need a separate getSession() call.
    const unsubscribe = onAuthStateChange((event, s) => {
      if (!hasInitialSessionLoaded.current) {
        // First callback — this is session restoration (or null if not logged in).
        // Go straight to the appropriate screen with no modal.
        hasInitialSessionLoaded.current = true;
        setSession(s);
      } else if (event === 'SIGNED_IN' && s) {
        // A fresh manual login after the app has been running.
        // Show the "Welcome back" modal before navigating to Home.
        setSession(s);
        setShowLoginSuccessModal(true);
      } else {
        // All other events (SIGNED_OUT, TOKEN_REFRESHED, etc.)
        setSession(s);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    // 1. Logo bounces in
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // 2. Text fades in
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      // 3. Status message fades in
      Animated.timing(msgOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Progress bar fills over duration
    Animated.timing(progressWidth, {
      toValue: 1,
      duration: SPLASH_DURATION - 800,
      delay: 800,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      useNativeDriver: false,
    }).start();

    // Pulse the logo gently
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.04,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    const pulseTimer = setTimeout(() => pulse.start(), 1200);

    // Cycle loading messages
    const msgInterval = setInterval(() => {
      setLoadingMsg((prev) => {
        const idx = LOADING_MESSAGES.indexOf(prev);
        return LOADING_MESSAGES[(idx + 1) % LOADING_MESSAGES.length];
      });
    }, 1200);

    // Fade out and transition
    const exitTimer = setTimeout(() => {
      pulse.stop();
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => setIsLoading(false));
    }, SPLASH_DURATION);

    return () => {
      clearTimeout(pulseTimer);
      clearTimeout(exitTimer);
      clearInterval(msgInterval);
      pulse.stop();
    };
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    setToastVisible(true);
    Animated.sequence([
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.delay(2500),
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => setToastVisible(false));
  };

  const handleBookNow = () => setActiveTab('book');
  const handleTabPress = (tab) => setActiveTab(tab);

  const handleBookingComplete = (newBooking) => {
    setBookings((prev) => [...prev, newBooking]);
    showToast('Booking confirmed!');
    setActiveTab('bookings');
  };

  const handleCancelBooking = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' } : b
      )
    );
    showToast('Booking cancelled.');
  };

  if (isLoading) {
    return (
      <Animated.View style={[styles.splashContainer, { opacity: splashOpacity }]}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

        {/* Animated Logo */}
        <Animated.View
          style={[
            styles.logoWrap,
            {
              opacity: logoOpacity,
              transform: [{ scale: Animated.multiply(logoScale, pulseAnim) }],
            },
          ]}
        >
          <Logo size="lg" />
        </Animated.View>

        {/* Wordmark */}
        <Animated.View style={[styles.wordmarkRow, { opacity: textOpacity }]}>
          <Text style={styles.wordPark}>Park</Text>
          <Text style={styles.wordEasy}>Easy</Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.Text style={[styles.tagline, { opacity: textOpacity }]}>
          Smart Parking, Simplified
        </Animated.Text>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressWidth.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

        {/* Status message */}
        <Animated.Text style={[styles.loadingMsg, { opacity: msgOpacity }]}>
          {loadingMsg}
        </Animated.Text>

        {/* Footer */}
        <View style={styles.splashFooter}>
          <Text style={styles.footerText}>Built for SSCR</Text>
        </View>
      </Animated.View>
    );
  }

  // If no session after splash, show auth screen
  if (!session) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
          <AuthScreen />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      {activeTab === 'home' && <HomeScreen onBookNow={handleBookNow} onViewBookings={() => setActiveTab('bookings')} />}
      {activeTab === 'book' && (
        <BookScreen onBookingComplete={handleBookingComplete} session={session} />
      )}
      {activeTab === 'bookings' && (
        <BookingsScreen
          bookings={bookings}
          onCancelBooking={handleCancelBooking}
          session={session}
        />
      )}
      {activeTab === 'profile' && (
        <ProfileScreen session={session} />
      )}

      <BottomTabBar activeTab={activeTab} onTabPress={handleTabPress} />

      {/* Toast — rendered last for highest z-order on Android */}
      {toastVisible && (
        <Animated.View
          style={[
            styles.toast,
            {
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.toastDot} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      {/* Login Success Modal */}
      <Modal
        visible={showLoginSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLoginSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalIcon}>👋</Text>
            <Text style={styles.modalTitle}>Welcome back!</Text>
            <Text style={styles.modalBody}>You're now signed in.</Text>
            <Pressable
              style={({ pressed }) => [
                styles.modalButton,
                pressed && styles.modalButtonPressed,
              ]}
              onPress={() => setShowLoginSuccessModal(false)}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  // Main app
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Splash screen
  splashContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  logoWrap: {
    marginBottom: spacing.lg,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  wordPark: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  wordEasy: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  progressTrack: {
    width: 200,
    height: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  loadingMsg: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  splashFooter: {
    position: 'absolute',
    bottom: spacing.xl + spacing.md,
  },
  footerText: {
    ...typography.captionBold,
    color: colors.textTertiary,
    letterSpacing: 1,
  },

  // Toast
  toast: {
    position: 'absolute',
    bottom: 110,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: colors.textPrimary,
    borderRadius: radius.full,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 10,
    ...shadows.float,
  },
  toastDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: spacing.sm,
  },
  toastText: {
    ...typography.label,
    color: colors.buttonText,
  },

  // Login success modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 37, 54, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.float,
  },
  modalIcon: {
    fontSize: 40,
    marginBottom: spacing.md,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  modalBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  modalButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  modalButtonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  modalButtonText: {
    ...typography.button,
    color: colors.buttonText,
  },
});
