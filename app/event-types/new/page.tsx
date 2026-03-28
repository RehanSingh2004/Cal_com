"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useEventTypes, useAvailability } from "@/lib/store";

function NewEventTypeForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const { eventTypes, addEventType, updateEventType, loading } = useEventTypes();
  const { schedules } = useAvailability();

  const existingEvent = editId ? eventTypes.find(e => e.id === editId) : null;

  const [formData, setFormData] = useState({
    title: existingEvent?.title || "",
    description: existingEvent?.description || "",
    duration: String(existingEvent?.duration || "30"),
    slug: existingEvent?.slug || "",
    scheduleId: existingEvent?.scheduleId || "default",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = {
        ...formData,
        duration: parseInt(formData.duration),
      };

      if (editId) {
        await updateEventType(editId, data);
      } else {
        await addEventType(data);
      }

      router.push("/event-types");
    } catch (error) {
      console.error('Failed to save event type:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-4">
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div className="flex items-center gap-4">
        <Link href="/event-types">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{editId ? "Edit Event Type" : "Add a New Event Type"}</h1>
          <p className="text-sm text-neutral-400">
            {editId ? "Update your event type settings." : "Create a new event type for people to book."}
          </p>
        </div>
      </div>

      <Card className="border-white/10 bg-neutral-900/50">
        <CardHeader className="border-b border-white/10 bg-white/5">
          <CardTitle className="text-lg text-white">Event Details</CardTitle>
          <CardDescription className="text-neutral-400">
            Configure the basic settings for your event type.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g. 15 Minute Meeting"
                required
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Briefly describe the purpose of this meeting"
                className="min-h-[100px]"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="duration">Duration</Label>
                <Select
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className="bg-neutral-900 border-white/10 text-white"
                >
                  <option value="15">15 mins</option>
                  <option value="30">30 mins</option>
                  <option value="60">60 mins</option>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="scheduleId">Availability Schedule</Label>
                <Select
                  id="scheduleId"
                  name="scheduleId"
                  value={formData.scheduleId}
                  onChange={handleChange}
                  className="bg-neutral-900 border-white/10 text-white"
                >
                  {schedules?.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="slug">URL Slug</Label>
              <div className="flex items-center">
                <span className="flex h-9 items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-xs text-muted-foreground">
                  cal.com/user/
                </span>
                <Input
                  id="slug"
                  name="slug"
                  placeholder="meeting-slug"
                  className="rounded-l-none"
                  required
                  value={formData.slug}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
              <Link href="/event-types">
                <Button variant="outline" type="button">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewEventTypePage() {
  return (
    <Suspense fallback={
      <div className="mx-auto max-w-2xl space-y-6 py-4">
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <NewEventTypeForm />
    </Suspense>
  );
}
