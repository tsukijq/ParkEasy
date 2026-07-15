import { supabase } from './supabase';

// Converts a local Date object to a 'YYYY-MM-DD' string using LOCAL date
// parts, not date.toISOString() (which converts to UTC first). For users
// in timezones ahead of UTC, like the Philippines (UTC+8), midnight local
// time becomes the previous day in UTC — so toISOString() can silently
// query/save the wrong date near midnight or for any local-morning booking.
function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Fetch all spots for a location, grouped by floor.
 * Returns: { location, floors: [{ label, spots: [{ id, code, spot_type }] }] }
 */
export async function fetchLocationWithSpots(locationId) {
  const { data: location, error: locError } = await supabase
    .from('parking_locations')
    .select('*')
    .eq('id', locationId)
    .single();

  if (locError) throw locError;

  const { data: spots, error: spotsError } = await supabase
    .from('parking_spots')
    .select('*')
    .eq('location_id', locationId)
    .eq('is_active', true)
    .order('code');

  if (spotsError) throw spotsError;

  // Group by floor_label
  const floorsMap = {};
  spots.forEach((spot) => {
    if (!floorsMap[spot.floor_label]) {
      floorsMap[spot.floor_label] = [];
    }
    floorsMap[spot.floor_label].push(spot);
  });

  const floors = Object.entries(floorsMap).map(([label, floorSpots]) => ({
    label,
    spots: floorSpots,
  }));

  return { location, floors };
}

/**
 * Get active bookings for a specific date (used to determine which spots are taken).
 * Optionally pass startTime/endTime ('HH:MM:SS') to only return bookings that
 * actually overlap that time range — without them, ANY booking that day is
 * returned, which makes a spot look "taken" all day even if the requested
 * time slot is actually free.
 * Returns array of { spot_id, start_time, end_time }.
 */
export async function fetchBookingsForDate(locationId, date, startTime, endTime) {
  const dateStr = toLocalDateString(date); // 'YYYY-MM-DD', timezone-safe

  let query = supabase
    .from('bookings')
    .select('spot_id, start_time, end_time')
    .eq('location_id', locationId)
    .eq('booking_date', dateStr)
    .eq('status', 'active');

  if (startTime && endTime) {
    // Overlap condition: existing.start < requested.end AND existing.end > requested.start
    // 'HH:MM:SS' strings compare correctly lexicographically, and Postgres
    // TIME columns compare natively, so this filters server-side.
    query = query.lt('start_time', endTime).gt('end_time', startTime);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data || [];
}

/**
 * Create a new booking atomically via Postgres RPC.
 * Uses row-level locking to prevent race conditions.
 * Returns: { success: boolean, booking_id?: string, error?: string }
 */
export async function createBooking({
  userId,
  spotId,
  locationId,
  bookingDate,
  startTime,
  endTime,
  vehicleNumber,
  totalPrice,
}) {
  const dateStr = toLocalDateString(bookingDate); // timezone-safe, matches fetchBookingsForDate

  const { data, error } = await supabase.rpc('book_slot', {
    p_spot_id: spotId,
    p_user_id: userId,
    p_location_id: locationId,
    p_booking_date: dateStr,
    p_start_time: startTime,
    p_end_time: endTime,
    p_vehicle_number: vehicleNumber,
    p_total_price: totalPrice,
  });

  if (error) throw error;

  // The RPC returns a JSONB object: { success, booking_id?, error? }
  if (!data.success) {
    const rpcError = new Error(data.error || 'Booking failed');
    rpcError.code = data.error; // e.g. 'slot_unavailable', 'invalid_time_range'
    throw rpcError;
  }

  return { id: data.booking_id, status: 'active' };
}

/**
 * Cancel a booking atomically via Postgres RPC.
 * Ensures the booking belongs to the user before cancelling.
 * Returns: { success: boolean, error?: string }
 */
export async function cancelBooking(bookingId, userId) {
  const { data, error } = await supabase.rpc('cancel_booking', {
    p_booking_id: bookingId,
    p_user_id: userId,
  });

  if (error) throw error;

  if (!data.success) {
    const rpcError = new Error(data.error || 'Cancellation failed');
    rpcError.code = data.error;
    throw rpcError;
  }

  return { success: true };
}

/**
 * Fetch all bookings for a user, ordered by most recent.
 */
export async function fetchUserBookings(userId) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      parking_spots ( code, floor_label, spot_type ),
      parking_locations ( name, rate_per_hour )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Subscribe to realtime booking changes for a location.
 * Returns the channel (call channel.unsubscribe() on cleanup).
 */
export function subscribeToBookings(locationId, onUpdate) {
  const channel = supabase
    .channel(`bookings-${locationId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'bookings',
        filter: `location_id=eq.${locationId}`,
      },
      (payload) => {
        onUpdate(payload);
      }
    )
    .subscribe();

  return channel;
}