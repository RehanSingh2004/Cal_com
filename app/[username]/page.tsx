"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Clock, ChevronRight, User } from "lucide-react";
import { useEventTypes } from "@/lib/store";
import { Button } from "@/components/ui/button";

export default function PublicProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { eventTypes } = useEventTypes();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Filter out hidden event types
  const publicEvents = eventTypes.filter(e => !e.isHidden);

  if (!isClient) return null;

  return (
    <div className="min-h-screen bg-[#F3F4F6] dark:bg-black py-12 px-4">
      <div className="max-w-xl mx-auto space-y-8">
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-white dark:bg-neutral-900 border border-border flex items-center justify-center shadow-sm">
            <User className="h-10 w-10 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-foreground capitalize">
              {username.replace(/-/g, " ")}
            </h1>
            <p className="text-muted-foreground">Welcome to my scheduling page. Please select an event below to book a time with me.</p>
          </div>
        </div>

        {/* Event Types List */}
        <div className="bg-background border border-border rounded-xl shadow-sm overflow-hidden">
          {publicEvents.map((event) => (
            <Link 
              key={event.id} 
              href={`/${username}/${event.slug}`}
              className="flex items-center justify-between p-6 hover:bg-muted/50 transition-colors border-b border-border last:border-0 group"
            >
              <div className="flex items-start gap-4">
                <div className="mt-1 h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                    {event.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{event.duration}m</span>
                  </div>
                  {event.description && (
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {event.description}
                    </p>
                  )}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-all group-hover:translate-x-1" />
            </Link>
          ))}

          {publicEvents.length === 0 && (
            <div className="p-12 text-center space-y-2">
              <p className="text-muted-foreground font-medium">No public events available.</p>
              <p className="text-sm text-muted-foreground/60">Check back later or contact the owner directly.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 pt-8">
          <span className="text-xs text-muted-foreground">Powered by</span>
          <div className="flex items-center gap-1 font-bold text-sm tracking-tight">
            <div className="h-4 w-4 rounded-full bg-foreground" />
            <span>Cal.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}
