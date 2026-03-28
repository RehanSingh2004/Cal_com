"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { EventListItem } from "@/components/event-types/event-list-item";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useEventTypes } from "@/lib/store";

export default function EventTypesPage() {
  const { eventTypes, loading, error, deleteEventType } = useEventTypes();

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading event types...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-center py-20">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto px-4 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white mb-2">Event types</h1>
          <p className="text-sm text-neutral-400 font-medium">
            Configure different events for people to book on your calendar.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search"
              className="pl-9 h-9 bg-neutral-900 border-neutral-800 text-sm focus:ring-0 focus:border-neutral-700"
            />
          </div>
          <Link
            href="/event-types/new"
            className={cn(
              buttonVariants({ variant: "default" }),
              "flex items-center gap-2 px-3 py-1.5 font-bold h-9 bg-white text-black hover:bg-neutral-200"
            )}
          >
            <Plus className="h-4 w-4" />
            New
          </Link>
        </div>
      </div>

      <div className="border border-white/10 rounded-lg overflow-hidden bg-black/40">
        {eventTypes.map((event) => (
          <EventListItem key={event.id} {...event} onDelete={deleteEventType} />
        ))}
        {eventTypes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-muted-foreground">No event types found. Create one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
