'use client'

import Link from 'next/link'
import { Ticket } from '@/types'
import Badge from '@/components/ui/Badge'
import {
  getPriorityColor,
  getStatusColor,
  getCategoryIcon,
  formatDate,
} from '@/lib/utils'
import { ExternalLink, User } from 'lucide-react'

interface TicketTableProps {
  tickets: Ticket[]
}

export default function TicketTable({ tickets }: TicketTableProps) {
  if (tickets.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">🎫</span>
        </div>
        <h3 className="text-navy-800 font-medium mb-1">No tickets found</h3>
        <p className="text-slate-500 text-sm">No tickets match your current filters.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto -mx-6">
      <table className="w-full min-w-[700px]">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Ticket</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned To</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Created</th>
            <th className="px-6 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {tickets.map((ticket) => (
            <tr
              key={ticket.id}
              className="hover:bg-slate-50/70 transition-colors group"
            >
              <td className="px-6 py-4">
                <div>
                  <p className="text-sm font-medium text-navy-900 group-hover:text-navy-700 line-clamp-1">
                    {ticket.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    #{ticket.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
              </td>
              <td className="px-4 py-4">
                <span className="text-sm text-slate-600 flex items-center gap-1.5 whitespace-nowrap">
                  <span>{getCategoryIcon(ticket.service_category)}</span>
                  <span className="hidden xl:inline">{ticket.service_category}</span>
                </span>
              </td>
              <td className="px-4 py-4">
                <Badge className={getPriorityColor(ticket.priority)}>
                  {ticket.priority}
                </Badge>
              </td>
              <td className="px-4 py-4">
                <Badge className={getStatusColor(ticket.status)}>
                  {ticket.status}
                </Badge>
              </td>
              <td className="px-4 py-4">
                {ticket.assignee ? (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-navy-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-navy-700 text-xs font-bold">
                        {ticket.assignee.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm text-slate-700 truncate max-w-[120px]">
                      {ticket.assignee.name}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3" />
                    Unassigned
                  </span>
                )}
              </td>
              <td className="px-4 py-4">
                <span className="text-sm text-slate-500 whitespace-nowrap">
                  {formatDate(ticket.created_at)}
                </span>
              </td>
              <td className="px-6 py-4">
                <Link
                  href={`/tickets/${ticket.id}`}
                  className="text-navy-600 hover:text-navy-800 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
