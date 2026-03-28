"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TimeSlotButtonProps {
  time: string;
  isSelected?: boolean;
  onClick: () => void;
}

export function TimeSlotButton({ time, isSelected, onClick }: TimeSlotButtonProps) {
  return (
    <Button
      variant="outline"
      className={cn(
        "h-12 text-sm font-bold transition-all duration-300 border-border hover:border-primary hover:bg-primary/5 text-foreground hover:text-primary",
        isSelected && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground border-primary"
      )}
      onClick={onClick}
    >
      {time}
    </Button>
  );
}
