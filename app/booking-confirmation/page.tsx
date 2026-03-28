"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BookingCard } from "@/components/booking/booking-card";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  
  const event = searchParams.get("event") || "Meeting";
  const date = searchParams.get("date") || "";
  const time = searchParams.get("time") || "";
  const name = searchParams.get("name") || "";
  const email = searchParams.get("email") || "";

  const formattedDate = date ? new Date(date).toLocaleDateString(undefined, { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  }) : "";

  return (
    <div className="min-h-screen bg-[#F3F4F6] dark:bg-black/10 flex items-center justify-center p-4">
      <BookingCard
        event={event}
        date={date}
        time={time}
        name={name}
        email={email}
        onDone={() => window.location.href = "/"}
        onPrint={() => window.print()}
      />
    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-muted"></div>
          <div className="h-4 w-32 bg-muted rounded"></div>
        </div>
      </div>
    }>
      <ConfirmationContent />
    </Suspense>
  );
}
