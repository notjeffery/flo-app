'use client'
import { LagosEvent, logClick } from '@/lib/lagosEvents'

export default function TicketButton({ event, className = '' }: { event: LagosEvent; className?: string }) {
  const base = `block text-center font-semibold rounded-lg px-5 py-3 ${className}`

  if (event.ended) {
    return <span className={`${base} bg-gray-800 text-gray-500`}>Ended</span>
  }
  if (event.ticketUrl) {
    return (
      <a
        href={event.ticketUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={e => { e.stopPropagation(); logClick(event.id, 'tickets') }}
        className={`${base} bg-white text-black`}
      >
        Get tickets
      </a>
    )
  }
  return <span className={`${base} bg-gray-800 text-gray-400`}>Tickets coming soon</span>
}
