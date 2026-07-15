CREATE OR REPLACE FUNCTION public.cancel_booking(
  p_booking_id UUID,
  p_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_booking bookings;
BEGIN
  -- Find the booking (must belong to user and be active)
  SELECT * INTO v_booking
  FROM bookings
  WHERE id = p_booking_id
    AND user_id = p_user_id
    AND status = 'active'
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'booking_not_found_or_not_owned'
    );
  END IF;

  -- Cancel the booking
  UPDATE bookings
  SET status = 'cancelled'
  WHERE id = p_booking_id;

  RETURN jsonb_build_object('success', true, 'error', null);
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;;
