'use client'

import { Suspense, useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/layout/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import TicketTable from '@/components/tickets/TicketTable'
import TicketFilters from '@/components/tickets/TicketFilters'
import { Ticket, TicketStatus, Priority, ServiceCategory } from '@/types'
import { PlusCircle, AlertCircle } from 'lucide-react'

interface Filters {
  search: string
  status: TicketStatus | ''
  priority: Priority | ''
  category: ServiceCategory | ''
}

function TicketsPageContent() {
  const searchParams = useSearchParams()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState<Filters>({
    search: '',
    status: (searchParams.get('status') as TicketStatus) || '',
    priority: '',
    category: '',
  })

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets')
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setTickets(json.data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      if (filters.status && t.status !== filters.status) return false
      if (filters.priority && t.priority !== filters.priority) return false
      if (filters.category && t.service_category !== filters.category) return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (
          !t.title.toLowerCase().includes(q) &&
          !t.description.toLowerCase().includes(q)
        ) return false
      }
      return true
    })
  }, [tickets, filters])

  return (
    <AppLayout>
      <PageHeader
        title="Tickets"
        subtitle={`${filteredTickets.length} ticket${filteredTickets.length !== 1 ? 's' : ''} found`}
        action={
          <Link href="/create-ticket">
            <Button variant="secondary">
              <PlusCircle className="w-4 h-4" />
              New Ticket
            </Button>
          </Link>
        }
      />

      <Card className="animate-slide-up">
        <CardBody>
          <TicketFilters filters={filters} onChange={setFilters} />

          {loading ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="lg" text="Loading tickets..." />
            </div>
          ) : error ? (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          ) : (
            <TicketTable tickets={filteredTickets} />
          )}
        </CardBody>
      </Card>
    </AppLayout>
  )
}

export default function TicketsPage() {
  return (
    <Suspense fallback={
      <AppLayout>
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" text="Loading tickets..." />
        </div>
      </AppLayout>
    }>
      <TicketsPageContent />
    </Suspense>
  )
}
