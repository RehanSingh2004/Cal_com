"use client";

import { useState, useEffect } from "react";
import { apiClient, type EventType, type AvailabilitySchedule, type Booking, type DayAvailability } from "./api";

// Types (re-exported for compatibility)
export type { EventType, AvailabilitySchedule, Booking, DayAvailability };

export interface DateOverride {
  id: string;
  date: string; // YYYY-MM-DD
  slots: { id: string; start: string; end: string }[];
  unavailable: boolean;
}

// Event Types Hook
export function useEventTypes() {
  const [eventTypes, setEventTypes] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEventTypes = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getEventTypes();
      setEventTypes(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch event types');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventTypes();
  }, []);

  const addEventType = async (event: Omit<EventType, "id">) => {
    try {
      const newEvent = await apiClient.createEventType(event);
      setEventTypes(prev => [...prev, newEvent]);
      return newEvent;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create event type');
      throw err;
    }
  };

  const updateEventType = async (id: string, updates: Partial<EventType>) => {
    try {
      const updated = await apiClient.updateEventType(id, updates);
      setEventTypes(prev => prev.map(e => e.id === id ? updated : e));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update event type');
      throw err;
    }
  };

  const deleteEventType = async (id: string) => {
    try {
      await apiClient.deleteEventType(id);
      setEventTypes(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event type');
      throw err;
    }
  };

  return {
    eventTypes,
    loading,
    error,
    addEventType,
    updateEventType,
    deleteEventType,
    refetch: fetchEventTypes
  };
}

// Availability Hook
export function useAvailability() {
  const [schedules, setSchedules] = useState<AvailabilitySchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAvailability();
      setSchedules(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch availability');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
  }, []);

  const updateAvailability = async (id: string, updates: Partial<AvailabilitySchedule>) => {
    try {
      const updated = await apiClient.updateAvailability(id, updates);
      setSchedules(prev => prev.map(s => s.id === id ? updated : s));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update availability');
      throw err;
    }
  };

  const activeSchedule = schedules.find(s => s.isDefault) || schedules[0];

  return {
    availability: activeSchedule,
    schedules,
    loading,
    error,
    updateAvailability,
    refetch: fetchAvailability
  };
}

// Bookings Hook
export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getBookings();
      setBookings(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const addBooking = async (booking: Omit<Booking, "id" | "status">) => {
    try {
      const newBooking = await apiClient.createBooking(booking);
      setBookings(prev => [...prev, newBooking]);
      return newBooking;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create booking');
      throw err;
    }
  };

  const cancelBooking = async (id: string) => {
    try {
      const updated = await apiClient.cancelBooking(id);
      setBookings(prev => prev.map(b => b.id === id ? updated : b));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel booking');
      throw err;
    }
  };

  const deleteBooking = async (id: string) => {
    try {
      await apiClient.deleteBooking(id);
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete booking');
      throw err;
    }
  };

  return {
    bookings,
    loading,
    error,
    addBooking,
    cancelBooking,
    deleteBooking,
    refetch: fetchBookings
  };
}

// Legacy hooks for compatibility (deprecated)
export function useSchedules() {
  const { schedules, updateAvailability, loading, error } = useAvailability();
  return {
    schedules,
    loading,
    error,
    updateSchedule: updateAvailability
  };
}
