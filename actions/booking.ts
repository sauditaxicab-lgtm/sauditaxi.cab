'use server';

import { normalizePhoneNumber } from '@/utils/phoneNormalization';
import { supabase } from '@/lib/supabase';
import type { BookingFormData, BookingSubmissionResult } from '@/types/booking';
import { ZodError } from 'zod';
import { sendEmail } from '@/lib/email';
import { escapeHtml } from '@/lib/booking-admin';

/**
 * Submits the booking form.
 * Supabase integration has been removed as per user request.
 * Now simply validates and returns success to allow for UI transitions.
 */
export async function submitBookingForm(
  formData: BookingFormData
): Promise<BookingSubmissionResult> {
  try {

    // 1. Validate phone
    if (!formData.phone || formData.phone.trim() === '' || formData.phone === '+' || formData.phone.length < 6) {
      return { success: false, error: 'Please provide a complete phone number' };
    }

    // 2. Normalize phone to E.164 format
    const normalizedPhone = normalizePhoneNumber(formData.phone);

    // Helper to extract destination string
    let destinationStr = '';
    let returnTrip: { date: string; time: string } | null = null;
    if (Array.isArray(formData.destinations)) {
      destinationStr = formData.destinations.join(' -> ');
    } else if (typeof formData.destinations === 'object' && formData.destinations !== null) {
      const rt = formData.destinations;
      destinationStr = rt.outbound?.destinations?.length ? rt.outbound.destinations.join(' -> ') : 'Return Trip';
      returnTrip = { date: rt.return?.date || '', time: rt.return?.time || '' };
    }

    // Insert into Supabase
    const baseRow = {
      pickup_location: formData.pickupLocation,
      destination: destinationStr,
      date: formData.date,
      passengers: formData.passengers.toString(),
      luggage: formData.luggage || '',
      vehicle: formData.vehicle || formData.vehicleName || formData.vehicleType || 'Any',
      phone: normalizedPhone,
      status: 'pending'
    };
    // Extra details for the admin panel. These columns are added by
    // supabase/booking_admin.sql; until that runs, fall back to the base row
    // so a booking is never lost.
    const extraRow = {
      name: formData.name || null,
      email: formData.email || null,
      time: formData.time || null,
      round_trip: !!returnTrip,
      return_date: returnTrip?.date || null,
      return_time: returnTrip?.time || null,
      trip_type: formData.flightNumber ? 'airport' : 'point_to_point',
      flight_number: formData.flightNumber || null,
      service_type: formData.serviceType || null,
      notes: formData.driverInstructions || null,
    };
    let { error: dbError } = await supabase.from('bookings').insert([{ ...baseRow, ...extraRow }]);
    if (dbError && (dbError.code === 'PGRST204' || dbError.code === '42703')) {
      ({ error: dbError } = await supabase.from('bookings').insert([baseRow]));
    }

    if (dbError) {
      console.error('Supabase booking insert error:', dbError);
    }

    // Send Email via Nodemailer
    const emailResult = await sendEmail({
      to: 'sauditaxicab@gmail.com',
      subject: `New Booking Request: ${formData.pickupLocation} to ${destinationStr}`,
      html: `
        <h1>New Booking Request</h1>
        <p><strong>Vehicle:</strong> ${escapeHtml(formData.vehicle || formData.vehicleName || formData.vehicleType || 'Any')}</p>
        <p><strong>Pickup:</strong> ${escapeHtml(formData.pickupLocation)}</p>
        <p><strong>Destination:</strong> ${escapeHtml(destinationStr)}</p>
        <p><strong>Date:</strong> ${escapeHtml(formData.date)}</p>
        <p><strong>Time:</strong> ${escapeHtml(formData.time || 'Not specified')}</p>
        <p><strong>Passengers:</strong> ${escapeHtml(formData.passengers)}</p>
        <p><strong>Luggage:</strong> ${escapeHtml(formData.luggage)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(normalizedPhone)}</p>
        <p><strong>Name:</strong> ${escapeHtml(formData.name || 'WhatsApp User')}</p>
        <h2>Other Details</h2>
        <p><strong>Service Type:</strong> ${escapeHtml(formData.serviceType || 'Standard')}</p>
        <p><strong>Flight Number:</strong> ${escapeHtml(formData.flightNumber || 'N/A')}</p>
        <p><strong>Instructions:</strong> ${escapeHtml(formData.driverInstructions || 'N/A')}</p>
      `,
    });

    if (!emailResult.success) {
      console.error('Email sending failed:', emailResult.error);
    } else {
      console.log('Email sent successfully');
    }

    if (dbError) {
      console.error('Supabase booking insert error:', dbError);
    }

    return { success: true };
  } catch (error) {
    console.error('Error in booking form submission:', error);

    // Handle Zod validation errors
    if (error instanceof ZodError && error.issues) {
      const fieldErrors: Record<string, string> = {};
      error.issues.forEach((issue) => {
        if (issue.path && issue.path.length > 0) {
          const field = issue.path[0] as string;
          fieldErrors[field] = issue.message;
        }
      });
      return {
        success: false,
        error: 'Please fix the errors in the form.',
        fieldErrors
      };
    }

    if (error instanceof Error) {
      return { success: false, error: error.message };
    }

    return {
      success: false,
      error: 'Failed to submit booking. Please try again.'
    };
  }
}
