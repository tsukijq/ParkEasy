import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import BookingCard from '../components/BookingCard';
import Logo from '../components/Logo';
import { fetchUserBookings, cancelBooking } from '../lib/bookings';
import { colors, spacing, typography, radius } from '../constants/theme';

export default function BookingsScreen({ bookings: propBookings, onCancelBooking, session }) {
  const [activeFilter, setActiveFilter] = useState('active');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async () => {
    if (!session?.user?.id) return;
    try {
      setLoading(true);
      setError('');
      const data = await fetchUserBookings(session.user.id);
      // Transform for BookingCard compatibility
      const formatted = data.map((b) => ({
        id: b.id,
        location: b.parking_locations?.name || 'Parking',
        spot: b.parking_spots?.code || '—',
        date: b.booking_date,
        time: `${b.start_time?.slice(0, 5)} - ${b.end_time?.slice(0, 5)}`,
        vehicle: b.vehicle_number,
        total: b.total_price,
        status: b.status,
      }));
      setBookings(formatted);
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings, propBookings]); // re-fetch when propBookings changes (new booking added)

  const handleCancel = async (bookingId) => {
    try {
      await cancelBooking(bookingId, session.user.id);
      // Optimistic: update local state
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      if (onCancelBooking) onCancelBooking(bookingId);
    } catch (err) {
      setError('Unable to cancel this booking.');
    }
  };

  const activeBookings = bookings.filter((b) => b.status === 'active');
  const doneBookings = bookings.filter((b) => b.status === 'completed');
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  const getFilteredBookings = () => {
    if (activeFilter === 'active') return activeBookings;
    if (activeFilter === 'completed') return doneBookings;
    return cancelledBookings;
  };

  const filteredBookings = getFilteredBookings();

  const tabs = [
    { key: 'active', label: 'Active', count: activeBookings.length },
    { key: 'completed', label: 'Done', count: doneBookings.length },
    { key: 'cancelled', label: 'Cancelled', count: cancelledBookings.length },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Logo size="sm" />
        <View style={styles.logoTextWrap}>
          <Text style={styles.logoPark}>Park</Text>
          <Text style={styles.logoEasy}>Easy</Text>
        </View>
      </View>

      {/* Page Title */}
      <Text style={styles.pageTitle}>My Bookings</Text>
      <Text style={styles.pageSubtitle}>View and manage your reservations</Text>

      {/* Tab Control */}
      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={({ pressed }) => [
              styles.tab,
              activeFilter === tab.key && styles.tabActive,
              pressed && styles.tabPressed,
            ]}
            onPress={() => setActiveFilter(tab.key)}
          >
            <Text
              style={[
                styles.tabLabel,
                activeFilter === tab.key && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
            <Text
              style={[
                styles.tabCount,
                activeFilter === tab.key && styles.tabCountActive,
              ]}
            >
              {tab.count}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Booking List */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loadingText}>Loading bookings...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorWrap}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : filteredBookings.length > 0 ? (
          filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancel}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No {activeFilter} bookings</Text>
            <Text style={styles.emptyText}>
              {activeFilter === 'active'
                ? 'Book a parking spot to see it here.'
                : activeFilter === 'completed'
                  ? 'Completed bookings will appear here.'
                  : 'Cancelled bookings will appear here.'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  logoTextWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  logoPark: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  logoEasy: {
    ...typography.h1,
    color: colors.primary,
  },
  pageTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  pageSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.xs,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabPressed: {
    opacity: 0.7,
  },
  tabLabel: {
    ...typography.label,
    color: colors.textSecondary,
  },
  tabLabelActive: {
    ...typography.labelBold,
    color: colors.textPrimary,
  },
  tabCount: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: 2,
  },
  tabCountActive: {
    ...typography.captionBold,
    color: colors.primary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: 100,
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing.xxxl,
  },
  loadingWrap: { alignItems: 'center', paddingTop: spacing.xxxl },
  loadingText: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
  errorWrap: { backgroundColor: colors.errorLight, borderRadius: radius.sm, padding: spacing.sm + 2, marginBottom: spacing.md },
  errorText: { ...typography.caption, color: colors.error },
  emptyIcon: {
    fontSize: 40,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
