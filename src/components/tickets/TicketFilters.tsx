'use client'

import { TicketStatus, Priority, ServiceCategory } from '@/types'
import { SERVICE_CATEGORIES, PRIORITIES, TICKET_STATUSES } from '@/lib/utils'
import { Search, X } from 'lucide-react'

interface Filters {
  search: string
  status: TicketStatus | ''
  priority: Priority | ''
  category: ServiceCategory | ''
}

interface TicketFiltersProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

export default function TicketFilters({ filters, onChange }: TicketFiltersProps) {
  const hasActiveFilters = filters.status || filters.priority || filters.category || filters.search

  const reset = () => onChange({ search: '', status: '', priority: '', category: '' })

  return (
    <div className="flex flex-wrap items-center gap-3 mb-6">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search tickets..."
          value={filters.search}
          onChange={e => onChange({ ...filters, search: e.target.value })}
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white text-navy-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
        />
      </div>

      {/* Status */}
      <select
        value={filters.status}
        onChange={e => onChange({ ...filters, status: e.target.value as TicketStatus | '' })}
        className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-500"
      >
        <option value="">All Statuses</option>
        {TICKET_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      {/* Priority */}
      <select
        value={filters.priority}
        onChange={e => onChange({ ...filters, priority: e.target.value as Priority | '' })}
        className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-500"
      >
        <option value="">All Priorities</option>
        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
      </select>

      {/* Category */}
      <select
        value={filters.category}
        onChange={e => onChange({ ...filters, category: e.target.value as ServiceCategory | '' })}
        className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-500"
      >
        <option value="">All Categories</option>
        {SERVICE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Clear */}
      {hasActiveFilters && (
        <button
          onClick={reset}
          className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg border border-red-200 transition-colors"
        >
          <X className="w-3 h-3" />
          Clear
        </button>
      )}
    </div>
  )
}
