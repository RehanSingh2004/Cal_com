"use client";

import React from "react";
import { CheckCircle2, Calendar as CalendarIcon, User, Mail, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface BookingCardProps {
  event: string;
  date: string;
  time: string;
  name: string;
  email: string;
  onDone?: () => void;
  onPrint?: () => void;
}

export function BookingCard({ 
  event, 
  date, 
  time, 
  name, 
  email, 
  onDone, 
  onPrint 
}: BookingCardProps) {
  const formattedDate = date ? new Date(date).toLocaleDateString(undefined, { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  }) : "";

  return (
    <Card className="w-full max-w-xl shadow-2xl border-border animate-in zoom-in-95 duration-500 bg-card text-card-foreground hover-lift">
      <CardHeader className="text-center pb-2">
        <div className="flex justify-center mb-4">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-primary" />
          </div>
        </div>
        <CardTitle className="text-3xl font-bold tracking-tight">This meeting is scheduled</CardTitle>
        <p className="text-muted-foreground text-sm font-medium">
          A calendar invitation has been sent to your email address.
        </p>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 border border-border">
            <div className="h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center shrink-0">
              <CalendarIcon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">{event}</p>
              <p className="text-sm text-muted-foreground">{formattedDate} at {time}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                <Globe className="h-3 w-3" />
                <span>Europe/London</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 px-1">
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="h-3.5 w-3.5" />
                <span className="text-xs font-medium uppercase tracking-wider">Guest</span>
              </div>
              <p className="text-sm font-medium">{name}</p>
            </div>
            <div className="space-y-1.5 px-1">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                <span className="text-xs font-medium uppercase tracking-wider">Email</span>
              </div>
              <p className="text-sm font-medium">{email}</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-border flex flex-col sm:flex-row gap-3">
          <Button variant="outline" className="flex-1 rounded-md" onClick={onPrint}>
            Print details
          </Button>
          <Button className="flex-1 rounded-md" onClick={onDone}>
            Done
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
