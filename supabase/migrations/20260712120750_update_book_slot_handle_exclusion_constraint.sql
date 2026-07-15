CREATE OR REPLACE FUNCTION public.book_slot(
  p_spot_id UUID,
  p_user_id UUID,
  p_location_id UUID,
  p_booking_date DATE,
  p_start_time TIME,
  p_end_time TIME,
  p_vehicle_number TEXT,
  p_total_price NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_conflict_count INT;
  v_booking bookings;
BEGIN
  -- Validate time range
  IF p_end_time <= p_start_time THEN
    RETURN jsonb_build_object('success', false, 'error', 'invalid_time_range');
  END IF;

  -- Lock the spot row to prevent concurrent bookings (serializable check)
  PERFORM 1 FROM parking_spots WHERE id = p_spot_id FOR UPDATE;

  -- Check for overlapping active bookings on the same spot+date
  SELECT COUNT(*) INTO v_conflict_count
  FROM bookings
  WHERE spot_id = p_spot_id
    AND booking_date = p_booking_date
    AND status = 'active'
    AND start_time < p_end_time
    AND end_time > p_start_time;

  IF v_conflict_count > 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'slot_unavailable');
  END IF;

  -- Insert the booking
  INSERT INTO bookings (user_id, spot_id, location_id, booking_date, start_time, end_time, vehicle_number, total_price, status)
  VALUES (p_user_id, p_spot_id, p_location_id, p_booking_date, p_start_time, p_end_time, p_vehicle_number, p_total_price, 'active')
  RETURNING * INTO v_booking;

  RETURN jsonb_build_object(
    'success', true,
    'booking_id', v_booking.id,
    'error', null
  );
EXCEPTION
  WHEN exclusion_violation THEN
    -- Exclusion constraint caught a race condition the FOR UPDATE missed
    RETURN jsonb_build_object('success', false, 'error', 'slot_unavailable');
  WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;;
