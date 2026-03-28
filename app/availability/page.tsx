"use client";

import { Globe, Save, Plus, Trash2, Calendar as CalendarIcon, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AvailabilityRow, TimeSlot } from "@/components/availability/availability-row";
import { useAvailability, DateOverride } from "@/lib/store";
import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export default function AvailabilityPage() {
  const { availability, schedules, updateAvailability, loading, error } = useAvailability();
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(null);

  const activeSchedule = schedules?.find(s => s.id === selectedScheduleId) || availability;

  useEffect(() => {
    if (activeSchedule && !selectedScheduleId) {
      setSelectedScheduleId(activeSchedule.id);
    }
  }, [activeSchedule, selectedScheduleId]);

  const [localName, setLocalName] = useState(activeSchedule?.name || "");
  const [localDays, setLocalDays] = useState(activeSchedule?.days || []);
  const [timezone, setTimezone] = useState(activeSchedule?.timezone || "");
  const [dateOverrides, setDateOverrides] = useState<DateOverride[]>(activeSchedule?.dateOverrides || []);

  useEffect(() => {
    if (activeSchedule) {
      setLocalName(activeSchedule.name);
      setLocalDays(activeSchedule.days);
      setTimezone(activeSchedule.timezone);
      setDateOverrides(activeSchedule.dateOverrides);
    }
  }, [activeSchedule?.id]);

  const [saving, setSaving] = useState(false);

  const handleToggle = (dayName: string, enabled: boolean) => {
    setLocalDays((prev) =>
      prev.map((item) => (item.day === dayName ? { ...item, enabled } : item))
    );
  };

  const handleAddSlot = (dayName: string) => {
    setLocalDays((prev) =>
      prev.map((item) => {
        if (item.day === dayName) {
          const newSlot: TimeSlot = {
            id: `${dayName}-${Date.now()}`,
            start: "09:00",
            end: "17:00",
          };
          return { ...item, slots: [...item.slots, newSlot] };
        }
        return item;
      })
    );
  };

  const handleUpdateSlot = (dayName: string, slotId: string, field: "start" | "end", value: string) => {
    setLocalDays((prev) =>
      prev.map((item) => {
        if (item.day === dayName) {
          return {
            ...item,
            slots: item.slots.map((slot) => (slot.id === slotId ? { ...slot, [field]: value } : slot)),
          };
        }
        return item;
      })
    );
  };

  const handleRemoveSlot = (dayName: string, slotId: string) => {
    setLocalDays((prev) =>
      prev.map((item) => {
        if (item.day === dayName) {
          return {
            ...item,
            slots: item.slots.filter((slot) => slot.id !== slotId),
          };
        }
        return item;
      })
    );
  };

  const handleAddOverride = () => {
    const newOverride: DateOverride = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      slots: [{ id: 'o-1', start: "09:00", end: "17:00" }],
      unavailable: false
    };
    setDateOverrides([...dateOverrides, newOverride]);
  };

  const handleUpdateOverride = (id: string, updates: Partial<DateOverride>) => {
    setDateOverrides(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  };

  const handleSave = async () => {
    if (!activeSchedule) return;
    setSaving(true);
    try {
      await updateAvailability(activeSchedule.id, {
        name: localName,
        days: localDays,
        timezone,
        dateOverrides
      });
    } catch (error) {
      console.error('Failed to save availability:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
        <p className="text-muted-foreground">Loading availability...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-8">
      {/* Sidebar */}
      <div className="w-64 flex flex-col gap-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Schedules</h2>
        </div>
        <div className="space-y-1">
          {schedules?.map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedScheduleId(s.id)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors text-left",
                activeSchedule?.id === s.id
                  ? "bg-white/10 text-white font-medium"
                  : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}
            >
              <span className="truncate">{s.name}</span>
              {s.isDefault && <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-muted-foreground">Default</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 overflow-auto pr-4 space-y-6">
        <div className="flex items-center justify-between sticky top-0 bg-black z-10 py-2">
          <div className="flex items-center gap-4">
            <input
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              className="bg-transparent text-2xl font-bold tracking-tight text-foreground focus:outline-none border-b border-transparent focus:border-white/20 px-0"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 font-semibold">
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <Card className="border-border">
          <CardHeader className="border-b border-border bg-muted/30">
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="h-5 w-5 text-muted-foreground" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col gap-2 max-w-sm">
              <label className="text-sm font-medium">Timezone</label>
              <Select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                <option>Europe/London (GMT +00:00)</option>
                <option>America/New_York (EST -05:00)</option>
                <option>Asia/Kolkata (IST +05:30)</option>
                <option>Asia/Tokyo (JST +09:00)</option>
                <option>America/Los_Angeles (PST -08:00)</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="border-b border-border bg-muted/30 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Weekly Hours</CardTitle>
              <CardDescription>Set your recurring weekly availability.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="px-6 pb-2">
              {localDays.map((dayAvailability) => (
                <AvailabilityRow
                  key={dayAvailability.day}
                  day={dayAvailability.day}
                  enabled={dayAvailability.enabled}
                  slots={dayAvailability.slots}
                  onToggle={(checked) => handleToggle(dayAvailability.day, checked)}
                  onAddSlot={() => handleAddSlot(dayAvailability.day)}
                  onUpdateSlot={(slotId, field, value) =>
                    handleUpdateSlot(dayAvailability.day, slotId, field, value)
                  }
                  onRemoveSlot={(slotId) => handleRemoveSlot(dayAvailability.day, slotId)}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="border-b border-border bg-muted/30 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Date Overrides</CardTitle>
              <CardDescription>Add specific dates when you are unavailable or have different hours.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleAddOverride} className="gap-2">
              <Plus className="h-4 w-4" /> Add an override
            </Button>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {dateOverrides.map((override) => (
              <div key={override.id} className="flex items-center gap-4 py-3 border-b border-border last:border-0">
                <div className="flex items-center gap-2 flex-1">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={override.date}
                    onChange={(e) => handleUpdateOverride(override.id, { date: e.target.value })}
                    className="bg-transparent border-none focus:ring-0 text-sm"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={override.unavailable}
                      onChange={(e) => handleUpdateOverride(override.id, { unavailable: e.target.checked })}
                      className="rounded border-border bg-transparent"
                    />
                    <label className="text-sm">Unavailable</label>
                  </div>
                  {!override.unavailable && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Regular Hours</span>
                    </div>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500" onClick={() => setDateOverrides(dateOverrides.filter(o => o.id !== override.id))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {dateOverrides.length === 0 && (
              <div className="text-center py-8 text-sm text-muted-foreground">
                No date overrides added yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
