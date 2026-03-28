const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

class ApiClient {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Event Types
  async getEventTypes() {
    const response = await this.request<{ eventTypes: EventType[]; currentUser?: { username: string } } | EventType[]>('/api/event-types');
    
    // Handle both old and new response formats
    if (Array.isArray(response)) {
      return response;
    }
    
    // Store the current user's username for later use
    if (response.currentUser?.username) {
      localStorage.setItem('currentUsername', response.currentUser.username);
    }
    
    return response.eventTypes || [];
  }

  async createEventType(data: Omit<EventType, 'id'>) {
    return this.request<EventType>('/api/event-types', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEventType(id: string, data: Partial<EventType>) {
    return this.request<EventType>(`/api/event-types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEventType(id: string) {
    return this.request<{ message: string }>(`/api/event-types/${id}`, {
      method: 'DELETE',
    });
  }

  // Availability
  async getAvailability() {
    return this.request<AvailabilitySchedule[]>('/api/availability');
  }

  async updateAvailability(id: string, data: Partial<AvailabilitySchedule>) {
    return this.request<AvailabilitySchedule>(`/api/availability/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Bookings
  async getBookings() {
    return this.request<Booking[]>('/api/bookings');
  }

  async createBooking(data: Omit<Booking, 'id' | 'status'>) {
    return this.request<Booking>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async cancelBooking(id: string) {
    return this.request<Booking>(`/api/bookings/${id}/cancel`, {
      method: 'PUT',
    });
  }

  async deleteBooking(id: string) {
    return this.request<Booking>(`/api/bookings/${id}`, {
      method: 'DELETE',
    });
  }

  // Public API
  async getPublicEvent(username: string, slug: string) {
    return this.request<{ eventType: EventType; availability: AvailabilitySchedule }>(`/api/public/${username}/${slug}`);
  }

  async getPublicAvailability(username: string, slug: string, date: string) {
    return this.request<{ availableSlots: string[] }>(`/api/public/${username}/${slug}/availability?date=${date}`);
  }

  async createPublicBooking(username: string, slug: string, data: { name: string; email: string; date: string; time: string; notes?: string; rescheduleId?: string }) {
    return this.request<Booking>(`/api/public/${username}/${slug}/book`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();

// Types (matching backend)
export interface DayAvailability {
  day: string;
  enabled: boolean;
  slots: { id: string; start: string; end: string }[];
}

export interface DateOverride {
  id: string;
  date: string;
  slots: { id: string; start: string; end: string }[];
  unavailable: boolean;
}

export interface AvailabilitySchedule {
  id: string;
  name: string;
  isDefault: boolean;
  timezone: string;
  days: DayAvailability[];
  dateOverrides: DateOverride[];
}

export interface EventType {
  id: string;
  title: string;
  description: string;
  duration: number;
  slug: string;
  isHidden?: boolean;
  scheduleId?: string;
}

export interface Booking {
  id: string;
  eventTypeId: string;
  eventType?: EventType;
  userId: string;
  bookerName: string;
  bookerEmail: string;
  date: string;
  time: string;
  status: string;
  notes?: string;
  rescheduledToId?: string;
  rescheduledFromId?: string;
  createdAt?: string;
  updatedAt?: string;
}