"use client";

import React from "react";
import { Plus, Trash, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface TimeSlot {
  id: string;
  start: string;
  end: string;
}

interface AvailabilityRowProps {
  day: string;
  enabled: boolean;
  slots: TimeSlot[];
  onToggle: (checked: boolean) => void;
  onAddSlot: () => void;
  onUpdateSlot: (slotId: string, field: "start" | "end", value: string) => void;
  onRemoveSlot: (slotId: string) => void;
}

export function AvailabilityRow({
  day,
  enabled,
  slots,
  onToggle,
  onAddSlot,
  onUpdateSlot,
  onRemoveSlot,
}: AvailabilityRowProps) {
  return (
    <div className="flex flex-col border-b border-border py-4 px-2 last:border-0 sm:flex-row sm:items-start sm:gap-6 transition-colors hover:bg-muted/10 rounded-lg">
      <div className="flex items-center gap-3 w-32 sm:pt-2">
        <Switch checked={enabled} onCheckedChange={onToggle} />
        <span className={cn("text-sm font-medium", !enabled && "text-muted-foreground")}>
          {day}
        </span>
      </div>

      <div className="flex-1 space-y-3 mt-4 sm:mt-0">
        {!enabled ? (
          <p className="text-sm text-muted-foreground py-2 italic font-light">Unavailable</p>
        ) : (
          <div className="space-y-3">
            {slots.map((slot) => (
              <div key={slot.id} className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                <Input
                  type="time"
                  value={slot.start}
                  onChange={(e) => onUpdateSlot(slot.id, "start", e.target.value)}
                  className="w-32 h-9 text-sm focus:ring-1"
                />
                <span className="text-muted-foreground text-sm px-1">-</span>
                <Input
                  type="time"
                  value={slot.end}
                  onChange={(e) => onUpdateSlot(slot.id, "end", e.target.value)}
                  className="w-32 h-9 text-sm focus:ring-1"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveSlot(slot.id)}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 ml-2"
                >
                  <Trash className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={onAddSlot}
              className="h-9 text-sm font-semibold text-primary hover:bg-primary/5 gap-2 px-3 mt-1"
            >
              <Plus className="h-4 w-4" />
              Add time slot
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
