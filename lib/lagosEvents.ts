'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type LagosEvent = {
  id: string
  slug: string
  name: string
  venue: string
  address: string
  date: string
  endDate: string
  time: string
  price: number | null
  priceLabel: string
  isFree: boolean
  type: string
  igHandle: string | null
  ticketUrl: string | null
  description: string
  ended: boolean
}

const CATEGORY_LABEL: Record<string, string> = {
  concert: 'Concert',
  rave: 'Rave / Nightlife',
  arts: 'Food / Games / Arts',
}

// Today's date in Lagos as YYYY-MM-DD
export function lagosToday(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })
}

export function igUrl(handle: string | null): string | null {
  if (!handle) return null
  const h = handle.replace('@', '').trim()
  return h ? `https://instagram.com/${h}` : null
}

export function formatDateRange(start: string, end: string): string {
  const f = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return start === end ? f(start) : `${f(start)} – ${f(end)}`
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapRow(r: any, today: string): LagosEvent {
  return {
    id: r.id,
    slug: r.id,
    name: r.name,
    venue: r.venue || 'Venue to be announced',
    address: r.area || 'Lagos',
    date: r.start_date,
    endDate: r.end_date,
    time: r.time_text || '',
    price: r.price_from,
    priceLabel: r.price_label || '',
    isFree: !!r.is_free,
    type: CATEGORY_LABEL[r.category] || r.category,
    igHandle: r.organizer_ig,
    ticketUrl: r.ticket_url,
    description: r.notes || '',
    ended: r.end_date < today,
  }
}

export function useLagosEvents() {
  const [events, setEvents] = useState<LagosEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('lagos_events')
      .select('*')
      .order('start_date', { ascending: true })
      .then(({ data }) => {
        const today = lagosToday()
        setEvents((data || []).map(r => mapRow(r, today)))
        setLoading(false)
      })
  }, [])

  return { events, loading }
}

// Logs an outbound click. Never blocks the user from leaving.
export async function logClick(eventId: string, clickType: 'tickets' | 'instagram') {
  try {
    const { data } = await supabase.auth.getUser()
    await supabase.from('event_clicks').insert({
      event_id: eventId,
      click_type: clickType,
      user_id: data.user?.id ?? null,
    })
  } catch {
    /* ignore */
  }
}
