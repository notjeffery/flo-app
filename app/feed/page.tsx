'use client'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import BottomNav from '../components/BottomNav'
import TicketButton from '../components/TicketButton'
import { LagosEvent, useLagosEvents, formatDateRange } from '@/lib/lagosEvents'

const VIEWS = ['Upcoming', 'Past']
const CATS = ['All', 'Concert', 'Rave / Nightlife', 'Food / Games / Arts']

const GRADIENTS = [
  'from-yellow-700 via-neutral-900 to-black',
  'from-purple-800 via-neutral-900 to-black',
  'from-rose-800 via-neutral-900 to-black',
  'from-emerald-800 via-neutral-900 to-black',
  'from-blue-800 via-neutral-900 to-black',
]
const gradientFor = (id: string) =>
  GRADIENTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % GRADIENTS.length]

function priceText(e: LagosEvent) {
  if (e.isFree && !e.price) return e.priceLabel || 'Free'
  return e.priceLabel || (e.price ? `From ₦${e.price.toLocaleString()}` : 'Price on request')
}

function EventSlide({ event }: { event: LagosEvent }) {
  const router = useRouter()
  return (
    <div className="relative w-full h-screen flex-shrink-0 snap-start overflow-hidden bg-black">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradientFor(event.id)} ${event.ended ? 'opacity-50' : ''}`} />
      <div className="absolute inset-0 flex items-center justify-center px-8 pb-32">
        <h2 className="text-4xl font-black text-white/90 text-center leading-tight">{event.name}</h2>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />

      <div
        className="absolute bottom-0 left-0 right-0 px-4 pb-28 z-10"
        onClick={() => router.push(`/events/${event.slug}`)}
      >
        <span className="text-xs bg-white text-black px-2 py-1 rounded mb-2 inline-block">{event.type}</span>
        <h3 className="text-xl font-bold text-white mb-1">{event.name}</h3>
        <p className="text-sm text-gray-300">📍 {event.venue}, {event.address}</p>
        <p className="text-sm text-gray-300 mb-1">📅 {formatDateRange(event.date, event.endDate)}{event.time && ` · ${event.time}`}</p>
        <p className="text-sm font-semibold text-white mb-3">{priceText(event)}</p>
        <TicketButton event={event} />
      </div>
    </div>
  )
}

function EventCard({ event }: { event: LagosEvent }) {
  return (
    <Link href={`/events/${event.slug}`} className="block bg-gray-900 rounded-2xl overflow-hidden hover:opacity-90 transition">
      <div className={`h-40 bg-gradient-to-br ${gradientFor(event.id)} flex items-center justify-center px-6 ${event.ended ? 'opacity-50' : ''}`}>
        <h3 className="text-2xl font-black text-white/90 text-center">{event.name}</h3>
      </div>
      <div className="p-4">
        <span className="text-xs bg-white text-black px-2 py-1 rounded">{event.type}</span>
        <h3 className="font-bold text-lg mt-2">{event.name}</h3>
        <p className="text-sm text-gray-400 mt-1">📍 {event.venue}, {event.address}</p>
        <p className="text-sm text-gray-400">📅 {formatDateRange(event.date, event.endDate)}{event.time && ` · ${event.time}`}</p>
        <p className="text-sm font-semibold mt-2 mb-3">{priceText(event)}</p>
        <TicketButton event={event} />
      </div>
    </Link>
  )
}

export default function FeedPage() {
  const [view, setView] = useState(0)
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const [isMobile, setIsMobile] = useState(false)
  const { events, loading } = useLagosEvents()

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const shown = useMemo(
    () =>
      events
        .filter(e => (view === 0 ? !e.ended : e.ended))
        .filter(e => cat === 'All' || e.type === cat)
        .filter(e => {
          const t = q.trim().toLowerCase()
          if (!t) return true
          return [e.name, e.venue, e.address, e.type].some(v => v.toLowerCase().includes(t))
        }),
    [events, view, cat, q]
  )

  const empty = (
    <div className="h-full flex items-center justify-center text-gray-400 text-sm px-8 text-center">
      {loading ? 'Loading events…' : view === 0 ? 'No events match your search.' : 'No past events yet.'}
    </div>
  )

  const tabs = (cls: string, btn: (active: boolean) => string) => (
    <div className={cls}>
      {VIEWS.map((t, i) => (
        <button key={t} onClick={() => setView(i)} className={btn(view === i)}>{t}</button>
      ))}
    </div>
  )

  const search = (
    <div className="px-4 pt-2">
      <input
        value={q}
        onChange={e => setQ(e.target.value)}
        placeholder="Search events, venues, areas…"
        className="w-full bg-gray-900/90 text-white placeholder-gray-500 text-sm rounded-full px-4 py-2 outline-none border border-gray-700 focus:border-white"
      />
    </div>
  )

  const chips = (
    <div className="flex gap-2 overflow-x-auto px-4 py-2" style={{ scrollbarWidth: 'none' }}>
      {CATS.map(c => (
        <button
          key={c}
          onClick={() => setCat(c)}
          className={`whitespace-nowrap text-xs px-3 py-1.5 rounded-full border ${cat === c ? 'bg-white text-black border-white' : 'border-gray-600 text-gray-300'}`}
        >
          {c}
        </button>
      ))}
    </div>
  )

  if (isMobile) {
    return (
      <div className="h-screen overflow-hidden flex flex-col">
        <header className="absolute top-0 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center">
          <img src="/flo-logo.webp" alt="flo" className="h-7 object-contain" />
          <Link href="/profile" className="text-2xl">👤</Link>
        </header>
        {tabs('absolute top-14 left-0 right-0 z-50 flex justify-center gap-6', a =>
          `text-sm font-semibold pb-1 transition ${a ? 'text-white border-b-2 border-white' : 'text-white/50'}`)}
        <div className="absolute top-24 left-0 right-0 z-50">{search}{chips}</div>

        <div className="flex-1 overflow-y-scroll snap-y snap-mandatory" style={{ scrollbarWidth: 'none' }}>
          {shown.length ? shown.map(e => <EventSlide key={e.id} event={e} />) : empty}
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-50 bg-black border-b border-gray-800">
        <div className="flex justify-between items-center px-6 py-4">
          <img src="/flo-logo.webp" alt="flo" className="h-7 object-contain" />
          <Link href="/profile" className="text-2xl">👤</Link>
        </div>
        {tabs('flex border-t border-gray-800', a =>
          `flex-1 py-3 text-sm font-semibold transition ${a ? 'border-b-2 border-white' : 'text-gray-400'}`)}
        {search}
        {chips}
      </header>
      <main className="space-y-6 px-6 py-6 max-w-2xl mx-auto">
        {shown.length ? shown.map(e => <EventCard key={e.id} event={e} />) : <div className="py-20">{empty}</div>}
      </main>
      <BottomNav />
    </div>
  )
}
