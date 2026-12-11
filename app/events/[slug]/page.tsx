'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import TicketButton from '../../components/TicketButton'
import { LagosEvent, mapRow, lagosToday, formatDateRange } from '@/lib/lagosEvents'

export default function EventPage() {
  const params = useParams()
  const router = useRouter()
  const [event, setEvent] = useState<LagosEvent | null>(null)
  const [loading, setLoading] = useState(true)
  const [interested, setInterested] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [attendeeCount, setAttendeeCount] = useState(0)

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('lagos_events').select('*').eq('id', params.slug).single()
      if (data) {
        const ev = mapRow(data, lagosToday())
        setEvent(ev)
        const { count } = await supabase
          .from('interests').select('*', { count: 'exact', head: true }).eq('event_id', ev.id)
        setAttendeeCount(count || 0)
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUserId(user.id)
          const { data: i } = await supabase
            .from('interests').select('*').eq('user_id', user.id).eq('event_id', ev.id).maybeSingle()
          if (i) setInterested(true)
        }
      }
      setLoading(false)
    }
    load()
  }, [params.slug])

  const toggleInterest = async () => {
    if (!event) return
    if (!userId) { router.push('/login'); return }
    const next = !interested
    setInterested(next)
    if (next) {
      await supabase.from('interests').insert({ user_id: userId, event_id: event.id })
      setAttendeeCount(c => c + 1)
    } else {
      await supabase.from('interests').delete().eq('user_id', userId).eq('event_id', event.id)
      setAttendeeCount(c => Math.max(0, c - 1))
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>
  if (!event) return <div className="min-h-screen flex items-center justify-center">Event not found</div>

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 bg-black border-b border-gray-800 px-6 py-4 z-20">
        <button onClick={() => router.back()} className="text-2xl">←</button>
      </header>

      <div className="h-56 bg-gradient-to-br from-yellow-700 via-neutral-900 to-black flex items-center justify-center px-6">
        <h1 className="text-3xl font-black text-center">{event.name}</h1>
      </div>

      <div className="px-6 py-6 space-y-6 max-w-2xl mx-auto">
        <div>
          <span className="text-xs bg-white text-black px-2 py-1 rounded">{event.type}</span>
          {event.description && <p className="text-gray-400 mt-3">{event.description}</p>}
        </div>

        <div className="space-y-3 text-sm">
          <p>📍 {event.venue}, {event.address}</p>
          <p>📅 {formatDateRange(event.date, event.endDate)}{event.time && ` · ${event.time}`}</p>
          <p>💰 {event.priceLabel || 'Price on request'}</p>
          {event.igHandle && <p>📸 {event.igHandle}</p>}
        </div>

        <p className="text-xs text-gray-500">Tickets sold by the organizer. Flo does not sell tickets.</p>

        <div className="bg-gray-900 rounded-xl p-4">
          <p className="text-sm text-gray-400 mb-2">{attendeeCount} people interested</p>
          <Link href={`/events/${event.slug}/attendees`} className="text-sm text-white underline">See who's going →</Link>
        </div>

        <button
          onClick={toggleInterest}
          className={`w-full px-6 py-4 rounded-lg font-semibold transition ${interested ? 'bg-white text-black' : 'bg-black text-white border-2 border-white'}`}
        >
          {interested ? '❤️ Interested' : '🤍 Mark Interested'}
        </button>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-black/90 border-t border-gray-800 p-4">
        <div className="max-w-2xl mx-auto"><TicketButton event={event} /></div>
      </div>
    </div>
  )
}
