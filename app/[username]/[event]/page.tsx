"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock, Globe, User, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/booking/calendar";
import { TimeSlotButton } from "@/components/booking/time-slot-button";
import { BookingForm } from "@/components/booking/booking-form";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/api";

// Time slots are generated and validated on the backend API
export default function PublicBookingPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = params.username as string;
  const eventSlug = params.event as string;
  const rescheduleId = searchParams.get("rescheduleId");

  const [eventData, setEventData] = useState<{ eventType: any; availability: any } | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [rescheduleBooking, setRescheduleBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"date" | "details">("date");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch event data
        const data = await apiClient.getPublicEvent(username, eventSlug);
        setEventData(data);
        
        // If rescheduling, fetch the existing booking
        if (rescheduleId) {
          // For now, we'll get booking data from the dashboard API
          // In a real app, you'd have a public endpoint to get booking details
          try {
            const bookings = await apiClient.getBookings();
            const existingBooking = bookings.find(b => b.id === rescheduleId);
            if (existingBooking) {
              setRescheduleBooking(existingBooking);
              // Pre-select the current date/time for rescheduling
              setSelectedDate(new Date(existingBooking.date));
              setSelectedTime(existingBooking.time);
            }
          } catch (err) {
            console.error('Failed to fetch reschedule booking:', err);
          }
        }
        
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load event');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [username, eventSlug, rescheduleId]);

  const handleDateSelect = async (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    
    try {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const availability = await apiClient.getPublicAvailability(username, eventSlug, dateStr);
      
      // For rescheduling, include the currently booked time slot
      let slots = availability.availableSlots;
      if (rescheduleBooking && rescheduleBooking.date === dateStr) {
        slots = [...slots, rescheduleBooking.time].sort();
      }
      
      setAvailableSlots(slots);
    } catch (err) {
      console.error('Failed to fetch availability:', err);
      setAvailableSlots([]);
    }
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep("details");
  };

  const handleConfirm = async (data: any) => {
    if (!selectedDate || !selectedTime) return;

    try {
      setBooking(true);
      
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      const bookingData = {
        name: data.name,
        email: data.email,
        date: dateStr,
        time: selectedTime,
        notes: data.notes || undefined,
        ...(rescheduleId && { rescheduleId }),
      };

      const result = await apiClient.createPublicBooking(username, eventSlug, bookingData);

      const searchParams = new URLSearchParams({
        event: eventData?.eventType.title || '',
        date: selectedDate.toISOString(),
        time: selectedTime,
        name: data.name,
        email: data.email,
      });
      router.push(`/booking-confirmation?${searchParams.toString()}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create booking');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] dark:bg-black/10 flex items-center justify-center p-4">
        <div className="bg-background border border-border rounded-xl shadow-xl w-full max-w-5xl flex items-center justify-center min-h-[500px]">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading event...</span>
        </div>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] dark:bg-black/10 flex items-center justify-center p-4">
        <div className="bg-background border border-border rounded-xl shadow-xl w-full max-w-5xl flex flex-col items-center justify-center min-h-[500px] text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Event Not Found</h1>
          <p className="text-muted-foreground">{error || 'This event may not exist or be available for booking.'}</p>
        </div>
      </div>
    );
  }

  const { eventType, availability } = eventData;

  return (
    <div className="min-h-screen bg-[#F3F4F6] dark:bg-black/10 flex items-center justify-center p-4">
      <div className="bg-background border border-border rounded-xl shadow-xl w-full max-w-5xl flex flex-col md:flex-row overflow-hidden min-h-[500px]">
        {/* Left Side: Info */}
        <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-border p-8 space-y-8 flex flex-col">
          <div className="space-y-4">
            <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
              <User className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{username}</p>
              <h1 className="text-2xl font-bold text-foreground">
                {rescheduleId ? 'Reschedule' : ''} {eventType.title}
              </h1>
              {rescheduleId && (
                <p className="text-sm text-muted-foreground mt-1">
                  Rescheduling your existing booking
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">{eventType.duration} Min</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Globe className="h-4 w-4" />
              <span className="text-sm font-medium">{availability.timezone.split(" (")[0]}</span>
            </div>
          </div>

          {selectedDate && selectedTime && (
            <div className="flex items-center gap-2 text-primary animate-in fade-in slide-in-from-left-2">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm font-bold">
                {selectedDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {selectedTime}
              </span>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="w-full md:flex-1 p-8 overflow-auto max-h-[90vh]">
          {step === "date" ? (
            <div className="h-full flex flex-col md:flex-row gap-8">
              <div className="w-full md:w-1/2">
                <h3 className="text-lg font-semibold mb-6">Select a Date</h3>
                <Calendar selectedDate={selectedDate} onSelectDate={handleDateSelect} />
              </div>
              
              <div className="w-full md:w-1/2">
                <h3 className="text-lg font-semibold mb-6">
                  {selectedDate 
                    ? selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
                    : "Select a date to see available times"
                  }
                </h3>
                {selectedDate ? (
                  <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    {availableSlots.map((time) => (
                      <TimeSlotButton
                        key={time}
                        time={time}
                        isSelected={selectedTime === time}
                        onClick={() => handleTimeSelect(time)}
                      />
                    ))}
                    {availableSlots.length === 0 && (
                      <div className="col-span-2 py-8 text-center text-sm text-muted-foreground">
                        No slots available on this day
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48 border-2 border-dashed border-border rounded-xl">
                    <p className="text-sm text-muted-foreground">Choose a date from the calendar</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="max-w-md mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
              <BookingForm 
                selectedDate={selectedDate!} 
                selectedTime={selectedTime!} 
                initialData={rescheduleBooking ? { 
                  name: rescheduleBooking.bookerName, 
                  email: rescheduleBooking.bookerEmail 
                } : undefined}
                onCancel={() => setStep("date")}
                onConfirm={handleConfirm}
                loading={booking}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
