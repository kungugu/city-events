// src/api/events.ts
import { Event, EventFormData, Category } from '../types/event';

const API_BASE = '/api';

// GET /api/events?category=1&from=2026-12-11&to=2026-12-20&upcoming=true&sort=asc
export async function fetchEvents(params: {
  category?: string;
  from?: string;
  to?: string;
  upcoming?: boolean;
  sort?: 'asc' | 'desc';
}): Promise<Event[]> {
  const query = new URLSearchParams();
  if (params.category) query.set('category', params.category);
  if (params.from) query.set('from', params.from);
  if (params.to) query.set('to', params.to);
  if (params.upcoming) query.set('upcoming', 'true');
  if (params.sort) query.set('sort', params.sort);

  const response = await fetch(`${API_BASE}/events?${query.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch events');

  const data = await response.json();
  return data.events || [];
}

// GET /api/events/{id}
export async function fetchEventById(id: number): Promise<Event> {
  const response = await fetch(`${API_BASE}/events/${id}`);
  if (!response.ok) {
    if (response.status === 404) throw new Error('Мероприятие не найдено');
    throw new Error('Failed to fetch event');
  }
  return response.json();
}

// POST /api/events
export async function createEvent(data: EventFormData): Promise<{ id: number }> {
  const response = await fetch(`${API_BASE}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create event');
  }
  return response.json();
}

// PUT /api/events/{id}
export async function updateEvent(id: number, data: EventFormData): Promise<{ id: number }> {
  const response = await fetch(`${API_BASE}/events/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update event');
  }
  return response.json();
}

// DELETE /api/events/{id}
export async function deleteEvent(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/events/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error('Мероприятие не найдено');
    throw new Error('Failed to delete event');
  }
}

// GET /api/categories
export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE}/categories`);
  if (!response.ok) throw new Error('Failed to fetch categories');

  const data = await response.json();
  return data.categories || [];
}