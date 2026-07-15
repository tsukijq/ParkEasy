import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import SpotButton from '../components/SpotButton';
import StatusChip from '../components/StatusChip';
import Logo from '../components/Logo';
import {
  fetchLocationWithSpots,
  fetchBookingsForDate,
  createBooking,
  subscribeToBookings,
} from '../lib/bookings';
import { colors, spacing, typography, radius, borders, shadows } from '../constants/theme';

// Default location ID (seeded in schema.sql)
const DEFAULT_LOCATION_ID = '00000000-0000-0000-0000-000000000001';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const RATE_PER_HOUR = 50;

// Generates 30-minute interval time slots, e.g. "06:00 AM"
const TIME_SLOTS = (() => {
  const slots = [];
  for (let h = 6; h <= 22; h++) {
    for (let m = 0; m < 60; m += 30) {
      if (h === 22 && m > 0) continue;
      const period = h < 12 ? 'AM' : 'PM';
      const displayHour = h % 12 === 0 ? 12 : h % 12;
      const displayMinute = m === 0 ? '00' : '30';
      slots.push(`${String(displayHour).padStart(2, '0')}:${displayMinute} ${period}`);
    }
  }
  return slots;
})();

function formatDate(date) {
  if (!date) return '';
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function isSameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function timeToMinutes(timeStr) {
  const [time, period] = timeStr.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

// Converts '09:30 AM' style display time to '09:30:00' 24h format for
// Postgres TIME columns / query params.
function toTime24(timeStr) {
  if (!timeStr) return null;
  const [time, period] = timeStr.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
}

function formatDuration(totalHours) {
  const hours = Math.floor(totalHours);
  const minutes = Math.round((totalHours - hours) * 60);
  if (hours > 0 && minutes > 0) return `${hours} hr ${minutes} min`;
  if (hours > 0) return `${hours} hr`;
  return `${minutes} min`;
}

function formatPeso(amount) {
  return `₱${amount.toFixed(2)}`;
}

export default function BookScreen({ onBookingComplete, session }) {
  const [locationsExpanded, setLocationsExpanded] = useState(true);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [parkingDate, setParkingDate] = useState(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Ref to avoid stale closure in realtime subscription callback
  const parkingDateRef = useRef(null);
  const startTimeRef = useRef('');
  const endTimeRef = useRef('');

  // Data from Supabase
  const [locationData, setLocationData] = useState(null);
  const [floors, setFloors] = useState([]);
  const [takenSpotIds, setTakenSpotIds] = useState(new Set());
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  // Separate from dataError on purpose: dataError gates whether the whole
  // booking UI renders at all (location card, spot grid, form). A failed
  // spot-availability refresh should NOT hide all of that — it should just
  // show a small inline warning while the rest of the screen stays usable.
  const [spotRefreshError, setSpotRefreshError] = useState('');

  const [isCalendarVisible, setCalendarVisible] = useState(false);
  const [isStartTimeVisible, setStartTimeVisible] = useState(false);
  const [isEndTimeVisible, setEndTimeVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, [isCalendarVisible]); // Recalculate when calendar opens to handle day rollover

  // Fetch location + spots on mount
  useEffect(() => {
    let channel = null;

    async function loadData() {
      try {
        setDataLoading(true);
        setDataError('');
        const result = await fetchLocationWithSpots(DEFAULT_LOCATION_ID);
        setLocationData(result.location);
        setFloors(result.floors);
      } catch (err) {
        setDataError(err.message || 'Failed to load parking data');
      } finally {
        setDataLoading(false);
      }
    }

    loadData();

    // Realtime subscription — refresh taken spots when bookings change
    channel = subscribeToBookings(DEFAULT_LOCATION_ID, () => {
      // Re-fetch taken spots for current date/time when any booking changes
      if (parkingDateRef.current) {
        refreshTakenSpots(parkingDateRef.current, startTimeRef.current, endTimeRef.current);
      }
    });

    return () => {
      if (channel) channel.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FIX #6: surface fetch failures instead of silently showing everything as
  // available. FIX #2 (partial, client-side): now accepts startTime/endTime
  // so the caller can request time-range-aware availability from
  // lib/bookings.js. NOTE: fetchBookingsForDate itself still needs a
  // lib/bookings.js update to actually filter by time range server-side —
  // see the accompanying note below this file.
  const refreshTakenSpots = useCallback(async (date, rangeStart, rangeEnd) => {
    if (!date) return;
    try {
      const bookingsForDate = await fetchBookingsForDate(
        DEFAULT_LOCATION_ID,
        date,
        rangeStart ? toTime24(rangeStart) : undefined,
        rangeEnd ? toTime24(rangeEnd) : undefined
      );
      const takenIds = new Set(bookingsForDate.map((b) => b.spot_id));
      setTakenSpotIds(takenIds);
      setSpotRefreshError('');
      return takenIds;
    } catch (err) {
      console.error('refreshTakenSpots failed:', err);
      const detail = err?.message || err?.code || JSON.stringify(err) || 'Unknown error';
      setSpotRefreshError(`Could not refresh spot availability: ${detail}`);
      return null;
    }
  }, []);

  // When date OR time range changes, fetch which spots are taken for that
  // specific range. If the user already has a spot selected, check whether
  // it's still free under the new time range — if not, warn them and clear
  // the stale selection instead of silently letting them submit a booking
  // for a spot that just became unavailable.
  useEffect(() => {
    parkingDateRef.current = parkingDate;
    startTimeRef.current = startTime;
    endTimeRef.current = endTime;
    if (parkingDate) {
      refreshTakenSpots(parkingDate, startTime, endTime).then((takenIds) => {
        if (takenIds && selectedSpot && takenIds.has(selectedSpot)) {
          Alert.alert(
            'Spot No Longer Available',
            'The spot you selected is already booked for this date and time. Please choose another spot.',
            [{ text: 'OK' }]
          );
          setSelectedSpot(null);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parkingDate, startTime, endTime, refreshTakenSpots]);

  const handleSpotPress = (spotId) => setSelectedSpot(spotId);

  // Helper to get spot status for the grid
  const getSpotStatus = (spot) => {
    if (takenSpotIds.has(spot.id)) return 'taken';
    return spot.spot_type; // 'standard', 'compact', 'ev', 'disabled'
  };

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d));
    return days;
  }, [calendarMonth]);

  const goToPrevMonth = () =>
    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  const goToNextMonth = () =>
    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));

  // FIX #3: clear a stale spot selection when the date changes, since
  // availability for that spot may be completely different on a new date.
  const handleSelectDate = (day) => {
    if (!day || day < today) return;
    setParkingDate(day);
    setSelectedSpot(null);
    setCalendarVisible(false);
  };

  const availableEndTimes = useMemo(() => {
    if (!startTime) return TIME_SLOTS;
    const startMinutes = timeToMinutes(startTime);
    return TIME_SLOTS.filter((slot) => timeToMinutes(slot) > startMinutes);
  }, [startTime]);

  const handleSelectStartTime = (slot) => {
    setStartTime(slot);
    if (endTime && timeToMinutes(endTime) <= timeToMinutes(slot)) setEndTime('');
    // Don't blindly clear the selected spot here — the useEffect that watches
    // startTime/endTime will re-check availability for the new range and
    // only clear + warn the user if the spot actually conflicts.
    setStartTimeVisible(false);
  };

  const handleSelectEndTime = (slot) => {
    setEndTime(slot);
    setEndTimeVisible(false);
  };

  const durationHours = useMemo(() => {
    if (!startTime || !endTime) return 0;
    const diffMinutes = timeToMinutes(endTime) - timeToMinutes(startTime);
    return diffMinutes <= 0 ? 0 : diffMinutes / 60;
  }, [startTime, endTime]);

  const ratePerHour = locationData?.rate_per_hour || 50;
  const totalPrice = durationHours * ratePerHour;

  const isFormValid =
    !!selectedSpot && !!parkingDate && !!startTime && !!endTime &&
    durationHours > 0 && vehicleNumber.trim().length > 0;

  const resetForm = () => {
    setSelectedSpot(null);
    setVehicleNumber('');
    setParkingDate(null);
    setStartTime('');
    setEndTime('');
  };

  const handleCompleteBooking = async () => {
    if (!isFormValid || submitting) return;

    // FIX #5: guard against a missing/expired session instead of letting
    // session.user.id throw an uncaught crash.
    if (!session?.user?.id) {
      Alert.alert('Not Logged In', 'Please log in again to complete your booking.', [{ text: 'OK' }]);
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({
        userId: session.user.id,
        spotId: selectedSpot,
        locationId: DEFAULT_LOCATION_ID,
        // NOTE: lib/bookings.js's createBooking expects a real Date object here
        // (it calls bookingDate.toISOString() internally) — do not pass a
        // pre-formatted string, that was the bug that broke this earlier.
        bookingDate: parkingDate,
        startTime: toTime24(startTime),
        endTime: toTime24(endTime),
        vehicleNumber: vehicleNumber.trim(),
        totalPrice: totalPrice,
      });

      // FIX #1: don't assume success just because the promise resolved.
      // If lib/bookings.js's createBooking ever returns
      // { success: false, error: 'slot_unavailable' } instead of throwing,
      // a resolved-but-failed booking would otherwise be shown to the user
      // as a success. This check closes that gap defensively.
      if (!booking || booking.success === false) {
        const errCode = booking?.error || '';
        if (errCode === 'slot_unavailable') {
          Alert.alert('Spot Taken', 'This slot was just taken. Please choose another.', [{ text: 'OK' }]);
          if (parkingDate) refreshTakenSpots(parkingDate, startTime, endTime);
          setSelectedSpot(null);
        } else {
          Alert.alert('Booking Failed', 'Something went wrong. Please try again.', [{ text: 'OK' }]);
        }
        setSubmitting(false);
        return;
      }

      // Format for the parent component
      const formattedBooking = {
        id: booking.id,
        location: locationData?.name || 'Parking',
        spot: floors.flatMap((f) => f.spots).find((s) => s.id === selectedSpot)?.code || selectedSpot,
        date: formatDate(parkingDate),
        time: `${startTime} - ${endTime}`,
        vehicle: vehicleNumber.trim(),
        total: totalPrice,
        status: 'active',
      };

      // Immediately refresh slot availability so the UI shows the spot as taken
      refreshTakenSpots(parkingDate, startTime, endTime);

      resetForm();
      if (onBookingComplete) onBookingComplete(formattedBooking);
    } catch (err) {
      const errCode = err.code || '';
      const msg = err.message || '';

      if (errCode === 'slot_unavailable' || msg.includes('slot_unavailable')) {
        Alert.alert('Spot Taken', 'This slot was just taken. Please choose another.', [{ text: 'OK' }]);
        // Refresh taken spots
        if (parkingDate) refreshTakenSpots(parkingDate, startTime, endTime);
        setSelectedSpot(null);
      } else {
        Alert.alert('Booking Failed', 'Something went wrong. Please try again.', [{ text: 'OK' }]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Logo size="sm" />
            <View style={styles.logoTextWrap}>
              <Text style={styles.logoPark}>Park</Text>
              <Text style={styles.logoEasy}>Easy</Text>
            </View>
          </View>

          <Text style={styles.pageTitle}>Book Parking</Text>
          <Text style={styles.pageSubtitle}>Select a location and your spot</Text>

          {/* Loading state */}
          {dataLoading && (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.loadingText}>Loading parking data...</Text>
            </View>
          )}

          {/* Error state */}
          {dataError ? (
            <View style={styles.errorWrap}>
              <Text style={styles.errorText}>⚠️ {dataError}</Text>
            </View>
          ) : null}

          {/* Content (only when data loaded) */}
          {!dataLoading && !dataError && locationData && (
            <>
              {/* Location Toggle */}
              <Pressable
                style={({ pressed }) => [
                  styles.sectionToggle,
                  pressed && styles.pressed,
                ]}
                onPress={() => setLocationsExpanded(!locationsExpanded)}
              >
                <Text style={styles.sectionLabel}>PARKING LOCATIONS</Text>
                <Text style={styles.chevron}>{locationsExpanded ? '▲' : '▼'}</Text>
              </Pressable>

              {locationsExpanded && (
                <View style={styles.locationCard}>
                  <Image
                    source={require('../assets/san-sebastian-basilica-20.jpg')}
                    style={styles.locationImage}
                    onError={(e) => console.warn('Location image failed to load:', e.nativeEvent.error)}
                  />
                  <View style={styles.locationDetails}>
                    <Text style={styles.locationName}>{locationData.name}</Text>
                    <Text style={styles.locationAddress}>{locationData.address}</Text>
                    <View style={styles.locationBottom}>
                      <Text style={styles.locationPrice}>₱{locationData.rate_per_hour}/hr</Text>
                      <View style={styles.slotsBadge}>
                        <Text style={styles.slotsText}>
                          {floors.reduce((sum, f) => sum + f.spots.length, 0) - takenSpotIds.size} available
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* ========== DATE & TIME CARD ========== */}
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>When are you parking?</Text>
                <Text style={styles.formSubtitle}>Choose your date and time</Text>

                <Text style={styles.fieldLabel}>Parking Location</Text>
                <View style={styles.dropdown}>
                  <Text style={styles.dropdownText}>
                    {locationData.name} — ₱{locationData.rate_per_hour}/hr
                  </Text>
                  <Text style={styles.chevronSmall}>▼</Text>
                </View>

                <Text style={styles.fieldLabel}>Parking Date</Text>
                <Pressable
                  style={({ pressed }) => [styles.dropdown, pressed && styles.pressed]}
                  onPress={() => setCalendarVisible(true)}
                >
                  <Text style={[styles.dropdownText, !parkingDate && styles.placeholder]}>
                    {parkingDate ? formatDate(parkingDate) : 'Select date'}
                  </Text>
                  <Text style={styles.fieldIcon}>📅</Text>
                </Pressable>

                <View style={styles.timeRow}>
                  <View style={styles.timeCol}>
                    <Text style={styles.fieldLabel}>Start Time</Text>
                    <Pressable
                      style={({ pressed }) => [styles.dropdown, pressed && styles.pressed]}
                      onPress={() => setStartTimeVisible(true)}
                    >
                      <Text style={[styles.dropdownText, !startTime && styles.placeholder]}>
                        {startTime || 'Select'}
                      </Text>
                      <Text style={styles.chevronSmall}>▼</Text>
                    </Pressable>
                  </View>
                  <View style={styles.timeGap} />
                  <View style={styles.timeCol}>
                    <Text style={styles.fieldLabel}>End Time</Text>
                    <Pressable
                      style={({ pressed }) => [styles.dropdown, pressed && styles.pressed]}
                      onPress={() => {
                        if (!startTime) { Alert.alert('Select a start time first'); return; }
                        setEndTimeVisible(true);
                      }}
                    >
                      <Text style={[styles.dropdownText, !endTime && styles.placeholder]}>
                        {endTime || 'Select'}
                      </Text>
                      <Text style={styles.chevronSmall}>▼</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* ========== CHOOSE A SPOT ========== */}
              <Text style={styles.sectionTitle}>Choose a Spot</Text>
              {!parkingDate && (
                <View style={styles.hintBox}>
                  <Text style={styles.hintText}>📅 Select a date first to see spot availability</Text>
                </View>
              )}
              {spotRefreshError ? (
                <View style={styles.errorWrap}>
                  <Text style={styles.errorText}>⚠️ {spotRefreshError}</Text>
                </View>
              ) : null}

              {/* Legend — always visible */}
              <View style={styles.legendRow}>
                <StatusChip label="Standard" status="standard" />
                <StatusChip label="Compact" status="compact" />
                <StatusChip label="EV" status="ev" />
                <StatusChip label="Accessible" status="disabled" />
                <StatusChip label="Taken" status="taken" />
              </View>

              {/* Spot grid — only enabled after date is selected */}
              <View style={!parkingDate ? styles.gridDisabled : undefined}>
                {floors.map((floor) => (
                  <View key={floor.label} style={styles.floorSection}>
                    <Text style={styles.floorLabel}>FLOOR/ZONE: {floor.label}</Text>
                    <View style={styles.spotGrid}>
                      {floor.spots.map((spot) => (
                        <SpotButton
                          key={spot.id}
                          code={spot.code}
                          status={!parkingDate ? 'standard' : getSpotStatus(spot)}
                          isSelected={selectedSpot === spot.id}
                          onPress={() => handleSpotPress(spot.id)}
                        />
                      ))}
                    </View>
                  </View>
                ))}
              </View>

              {/* ========== VEHICLE & CONFIRM CARD ========== */}
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>Vehicle & Confirm</Text>
                <Text style={styles.formSubtitle}>Enter your vehicle details to complete booking</Text>

                {startTime && endTime && (
                  <View style={[styles.priceSummary, durationHours <= 0 && styles.priceSummaryError]}>
                    {durationHours > 0 ? (
                      <>
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Duration</Text>
                          <Text style={styles.priceValue}>{formatDuration(durationHours)}</Text>
                        </View>
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Rate</Text>
                          <Text style={styles.priceValue}>{formatPeso(ratePerHour)}/hr</Text>
                        </View>
                        <View style={styles.priceDivider} />
                        <View style={styles.priceRow}>
                          <Text style={styles.priceTotalLabel}>Total Price</Text>
                          <Text style={styles.priceTotalValue}>{formatPeso(totalPrice)}</Text>
                        </View>
                      </>
                    ) : (
                      <Text style={styles.priceErrorText}>End Time must be after Start Time</Text>
                    )}
                  </View>
                )}

                <Text style={styles.fieldLabel}>Vehicle Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="E.G., ABC 1234"
                  placeholderTextColor={colors.textTertiary}
                  value={vehicleNumber}
                  onChangeText={setVehicleNumber}
                  autoCapitalize="characters"
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />

                <Pressable
                  style={({ pressed }) => [
                    styles.submitButton,
                    (!isFormValid || submitting) && styles.submitDisabled,
                    pressed && isFormValid && !submitting && styles.submitPressed,
                  ]}
                  onPress={handleCompleteBooking}
                  disabled={!isFormValid || submitting}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color={colors.buttonText} />
                  ) : (
                    <Text style={[styles.submitText, !isFormValid && styles.submitTextDisabled]}>
                      Complete Booking
                    </Text>
                  )}
                </Pressable>
              </View>
            </>
          )}
        </ScrollView>
      </TouchableWithoutFeedback>

      {/* Calendar Modal */}
      <Modal visible={isCalendarVisible} transparent animationType="fade" onRequestClose={() => setCalendarVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setCalendarVisible(false)}>
          <Pressable style={styles.calendarCard} onPress={() => { }}>
            <View style={styles.calendarHeader}>
              <Pressable style={styles.calendarNav} onPress={goToPrevMonth}>
                <Text style={styles.calendarNavText}>‹</Text>
              </Pressable>
              <Text style={styles.calendarMonth}>
                {MONTH_NAMES[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
              </Text>
              <Pressable style={styles.calendarNav} onPress={goToNextMonth}>
                <Text style={styles.calendarNavText}>›</Text>
              </Pressable>
            </View>
            <View style={styles.weekRow}>
              {WEEKDAY_LABELS.map((l, i) => (
                <Text key={i} style={styles.weekLabel}>{l}</Text>
              ))}
            </View>
            <View style={styles.dayGrid}>
              {calendarDays.map((day, idx) => {
                const isPast = day && day < today;
                const isSelected = day && isSameDay(day, parkingDate);
                const isToday = day && isSameDay(day, today) && !isSelected;
                return (
                  <Pressable
                    key={idx}
                    style={[styles.dayCell, isSelected && styles.dayCellSelected, isToday && styles.dayCellToday]}
                    disabled={!day || isPast}
                    onPress={() => handleSelectDate(day)}
                  >
                    {day && (
                      <Text style={[
                        styles.dayText,
                        isPast && styles.dayTextDisabled,
                        isSelected && styles.dayTextSelected,
                        isToday && styles.dayTextToday,
                      ]}>
                        {day.getDate()}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
            <Pressable style={({ pressed }) => [styles.modalClose, pressed && styles.pressed]} onPress={() => setCalendarVisible(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Start Time Modal */}
      <Modal visible={isStartTimeVisible} transparent animationType="fade" onRequestClose={() => setStartTimeVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setStartTimeVisible(false)}>
          <Pressable style={styles.timeCard} onPress={() => { }}>
            <Text style={styles.timeTitle}>Select Start Time</Text>
            <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false}>
              {TIME_SLOTS.map((slot) => (
                <Pressable
                  key={slot}
                  style={({ pressed }) => [
                    styles.timeItem,
                    slot === startTime && styles.timeItemSelected,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => handleSelectStartTime(slot)}
                >
                  <Text style={[styles.timeItemText, slot === startTime && styles.timeItemTextSelected]}>
                    {slot}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable style={({ pressed }) => [styles.modalClose, pressed && styles.pressed]} onPress={() => setStartTimeVisible(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* End Time Modal */}
      <Modal visible={isEndTimeVisible} transparent animationType="fade" onRequestClose={() => setEndTimeVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setEndTimeVisible(false)}>
          <Pressable style={styles.timeCard} onPress={() => { }}>
            <Text style={styles.timeTitle}>Select End Time</Text>
            <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false}>
              {availableEndTimes.map((slot) => (
                <Pressable
                  key={slot}
                  style={({ pressed }) => [
                    styles.timeItem,
                    slot === endTime && styles.timeItemSelected,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => handleSelectEndTime(slot)}
                >
                  <Text style={[styles.timeItemText, slot === endTime && styles.timeItemTextSelected]}>
                    {slot}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable style={({ pressed }) => [styles.modalClose, pressed && styles.pressed]} onPress={() => setEndTimeVisible(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.md, paddingBottom: 100 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  logoTextWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  logoPark: { ...typography.h1, color: colors.textPrimary },
  logoEasy: { ...typography.h1, color: colors.primary },
  pageTitle: { ...typography.h1, color: colors.textPrimary, marginTop: spacing.md },
  pageSubtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.md },

  // Loading & error states
  loadingWrap: { alignItems: 'center', paddingVertical: spacing.xl },
  loadingText: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
  errorWrap: { backgroundColor: colors.errorLight, borderRadius: radius.sm, padding: spacing.sm + 2, marginBottom: spacing.md },
  errorText: { ...typography.caption, color: colors.error },
  hintBox: { backgroundColor: colors.infoLight, borderRadius: radius.sm, padding: spacing.sm + 2, marginBottom: spacing.md },
  hintText: { ...typography.caption, color: colors.info },

  // Section toggle
  sectionToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  pressed: { opacity: 0.7 },
  sectionLabel: { ...typography.captionBold, color: colors.textSecondary, letterSpacing: 0.5 },
  chevron: { fontSize: 12, color: colors.textSecondary },

  // Location card
  locationCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.primary,
    marginBottom: spacing.lg,
  },
  locationImage: { width: 100, height: 100, backgroundColor: colors.surfaceAlt, borderTopLeftRadius: radius.lg, borderBottomLeftRadius: radius.lg },
  locationImagePlaceholder: { width: 100, height: 100, backgroundColor: colors.surfaceAlt, borderTopLeftRadius: radius.lg, borderBottomLeftRadius: radius.lg },
  locationDetails: { flex: 1, padding: spacing.sm + 4, justifyContent: 'space-between' },
  locationName: { ...typography.labelBold, color: colors.textPrimary },
  locationAddress: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  locationBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  locationPrice: { ...typography.price, color: colors.textPrimary },
  slotsBadge: { backgroundColor: colors.infoLight, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm },
  slotsText: { ...typography.captionBold, color: colors.info },

  // Spot section
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.lg, marginBottom: spacing.sm },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md },
  floorSection: { marginBottom: spacing.md, paddingLeft: spacing.sm },
  floorLabel: { ...typography.captionBold, color: colors.textSecondary, marginBottom: spacing.sm, letterSpacing: 0.5 },
  spotGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  gridDisabled: { opacity: 0.35, pointerEvents: 'none' },

  // Form card
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    ...borders.card,
  },
  formTitle: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  formSubtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },

  fieldLabel: { ...typography.captionBold, color: colors.textSecondary, marginBottom: spacing.sm, letterSpacing: 0.3 },
  fieldIcon: { fontSize: 14 },

  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    ...borders.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  dropdownText: { ...typography.body, color: colors.textPrimary },
  placeholder: { color: colors.textTertiary },
  chevronSmall: { fontSize: 11, color: colors.textTertiary },

  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    ...borders.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },

  timeRow: { flexDirection: 'row' },
  timeCol: { flex: 1 },
  timeGap: { width: spacing.sm },

  // Price summary
  priceSummary: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    ...borders.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  priceSummaryError: { borderColor: colors.error },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs + 2 },
  priceLabel: { ...typography.body, color: colors.textSecondary },
  priceValue: { ...typography.numeric, color: colors.textPrimary },
  priceDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  priceTotalLabel: { ...typography.labelBold, color: colors.textPrimary },
  priceTotalValue: { ...typography.priceLg, color: colors.primary },
  priceErrorText: { ...typography.captionBold, color: colors.error },

  // Submit button
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  submitDisabled: { opacity: 0.4 },
  submitPressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  submitText: { color: colors.buttonText, ...typography.button },
  submitTextDisabled: { color: colors.textTertiary },

  // Modal overlay
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 37, 54, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalClose: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
  },
  modalCloseText: { ...typography.button, color: colors.buttonText },

  // Calendar
  calendarCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...borders.card,
    padding: spacing.md,
    ...shadows.float,
  },
  calendarHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  calendarNav: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  calendarNavText: { ...typography.h2, color: colors.textPrimary },
  calendarMonth: { ...typography.labelBold, color: colors.textPrimary },
  weekRow: { flexDirection: 'row', marginBottom: spacing.md },
  weekLabel: { flex: 1, textAlign: 'center', ...typography.captionBold, color: colors.textSecondary },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%' },
  dayCell: { width: '14.28%', height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, marginBottom: spacing.xs },
  dayCellSelected: { backgroundColor: colors.primary },
  dayCellToday: { borderWidth: 1.5, borderColor: colors.primaryBorder },
  dayText: { ...typography.body, color: colors.textPrimary },
  dayTextDisabled: { color: colors.textTertiary },
  dayTextSelected: { color: colors.buttonText, fontWeight: '700' },
  dayTextToday: { color: colors.primary, fontWeight: '700' },

  // Time picker
  timeCard: {
    width: '100%',
    maxWidth: 300,
    maxHeight: '65%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...borders.card,
    padding: spacing.md,
    ...shadows.float,
  },
  timeTitle: { ...typography.labelBold, color: colors.textPrimary, marginBottom: spacing.sm },
  timeScroll: { maxHeight: 300 },
  timeItem: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.xs,
    backgroundColor: colors.surfaceAlt,
  },
  timeItemSelected: { backgroundColor: colors.primary },
  timeItemText: { ...typography.body, color: colors.textPrimary },
  timeItemTextSelected: { color: colors.buttonText, fontWeight: '600' },
});
