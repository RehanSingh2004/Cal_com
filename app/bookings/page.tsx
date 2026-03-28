"use client";

import React, { useState, useEffect, useMemo } from "react";

import { Calendar, Clock, User, ExternalLink, XCircle, Loader2, Filter, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBookings, useEventTypes } from "@/lib/store";

export default function BookingsPage() {
  const { bookings, loading, error, cancelBooking, deleteBooking } = useBookings();
  const { eventTypes } = useEventTypes();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const handleCancelBooking = async (id: string) => {
    try {
      setCancellingId(id);
      await cancelBooking(id);
    } catch (err) {
      console.error('Failed to cancel booking:', err);
    } finally {
      setCancellingId(null);
    }
  };

  const handleRemoveBooking = async (id: string) => {
    try {
      setRemovingId(id);
      await deleteBooking(id);
    } catch (err) {
      console.error('Failed to remove booking:', err);
    } finally {
      setRemovingId(null);
    }
  };

  // Categorize bookings
  const categorizedBookings = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const today = `${year}-${month}-${day}`;
    
    const upcoming = bookings.filter(booking => {
      if (booking.status?.toUpperCase() === 'CANCELLED') return false;
      return booking.date >= today || (booking.date === today && booking.time > now.toTimeString().slice(0, 5));
    });
    
    const past = bookings.filter(booking => {
      if (booking.status?.toUpperCase() === 'CANCELLED') return true;
      return booking.date < today || (booking.date === today && booking.time <= now.toTimeString().slice(0, 5));
    });

    return { upcoming, past };
  }, [bookings]);

  const BookingCard = ({ booking }: { booking: any }) => (
    <Card key={booking.id} className="border-border hover-lift overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center">
          <div className="flex-1 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">{booking.eventType?.title || 'Unknown Event'}</h3>
              <Badge variant={
                booking.status?.toUpperCase() === "UPCOMING" || booking.status === "confirmed" ? "default" : 
                booking.status?.toUpperCase() === "CANCELLED" ? "destructive" : 
                "secondary"
              }>
                {booking.status}
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {isClient 
                    ? new Date(booking.date + "T00:00:00").toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
                    : booking.date
                  }
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{booking.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{booking.bookerName}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-muted/30 border-t sm:border-t-0 sm:border-l border-border p-4 flex sm:flex-col justify-end gap-2 shrink-0">
            <Button variant="outline" size="sm" className="font-semibold text-xs gap-1.5 h-9">
              Details
            </Button>
            {(booking.status?.toUpperCase() === "UPCOMING" || booking.status === "confirmed") && categorizedBookings.upcoming.some(b => b.id === booking.id) && (
              <>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="font-semibold text-xs gap-1.5 h-9 hover:bg-white/5"
                  onClick={() => {
                    const event = eventTypes.find(e => e.id === booking.eventTypeId);
                    if (event) {
                      window.location.href = `/rehan-singh-z2c54k/${event.slug}?rescheduleId=${booking.id}`;
                    }
                  }}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Reschedule
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="font-semibold text-xs gap-1.5 h-9 text-red-500 hover:bg-red-500/10"
                  onClick={() => handleCancelBooking(booking.id)}
                  disabled={cancellingId === booking.id || removingId === booking.id}
                >
                  {cancellingId === booking.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  Cancel
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="font-semibold text-xs gap-1.5 h-9 text-red-500 hover:bg-red-500/10"
                  onClick={() => handleRemoveBooking(booking.id)}
                  disabled={removingId === booking.id || cancellingId === booking.id}
                >
                  {removingId === booking.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Remove
                </Button>
              </>
            )}
            {booking.status?.toUpperCase() === "CANCELLED" && (
              <span className="text-sm text-red-500 font-medium px-2 py-1">Cancelled</span>
            )}
            <Button variant="outline" size="sm" className="font-semibold text-xs gap-1.5 h-9">
              <ExternalLink className="h-3.5 w-3.5" />
              Meeting Link
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading bookings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <XCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-xl font-bold text-foreground mb-2">Failed to load bookings</h3>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Bookings</h1>
        <p className="text-sm text-muted-foreground">
          See upcoming and past events booked through your links.
        </p>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upcoming">
            Upcoming ({categorizedBookings.upcoming.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            Past ({categorizedBookings.past.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4 pt-2">
          {categorizedBookings.upcoming.length > 0 ? (
            categorizedBookings.upcoming.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-xl bg-muted/10">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-foreground">No upcoming bookings</h3>
              <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                Your upcoming bookings will appear here.
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4 pt-2">
          {categorizedBookings.past.length > 0 ? (
            categorizedBookings.past.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-xl bg-muted/10">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-foreground">No past bookings</h3>
              <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                Your past bookings will appear here.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {bookings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-xl bg-muted/10">
          <Calendar className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <h3 className="text-xl font-bold text-foreground">No bookings yet</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mt-2">
            Share your booking link with others to start receiving appointments.
          </p>
          <Button className="mt-6 font-bold px-6">Share Link</Button>
        </div>
      )}
    </div>
  );
}
