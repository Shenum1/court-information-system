'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import { useAuth } from '@/hooks/useAuth'
import { Ticket, Comment, TicketStatus, User } from '@/types'
import {
  getPriorityColor,
  getStatusColor,
  getCategoryIcon,
  formatDateTime,
  formatRelativeTime,
  TICKET_STATUSES,
} from '@/lib/utils'
import {
  ArrowLeft,
  AlertCircle,
  Clock,
  User as UserIcon,
  Tag,
  Calendar,
  MessageSquare,
  Send,
  RefreshCw,
} from 'lucide-react'

interface TicketWithComments extends Ticket {
  comments: Comment[]
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { profile } = useAuth()

  const [ticket, setTicket] = useState<TicketWithComments | null>(null)
  const [staffList, setStaffList] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [comment, setComment] = useState('')
  const [newStatus, setNewStatus] = useState<TicketStatus | ''>('')
  const [newAssignee, setNewAssignee] = useState<string>('')
  const [successMsg, setSuccessMsg] = useState('')

  const canManage = profile?.role === 'admin' || profile?.role === 'it_staff'

  const fetchTicket = useCallback(async () => {
    try {
      const res = await fetch(`/api/tickets/${id}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setTicket(json.data)
      setNewStatus(json.data.status)
      setNewAssignee(json.data.assigned_to || '')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [id])

  const fetchStaff = useCallback(async () => {
    const res = await fetch('/api/staff')
    const json = await res.json()
    if (res.ok) setStaffList(json.data)
  }, [])

  useEffect(() => {
    fetchTicket()
    if (canManage) fetchStaff()
  }, [canManage, fetchStaff, fetchTicket])

  const handleUpdate = async () => {
    if (!canManage) return
    setUpdating(true)
    setSuccessMsg('')

    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus || undefined,
          assigned_to: newAssignee || null,
          comment: comment.trim() || undefined,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)

      setComment('')
      setSuccessMsg('Ticket updated successfully.')
      await fetchTicket()
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUpdating(false)
    }
  }

  const handleAddComment = async () => {
    if (!comment.trim()) return
    setUpdating(true)
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: comment.trim() }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setComment('')
      await fetchTicket()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-24">
          <LoadingSpinner size="lg" text="Loading ticket..." />
        </div>
      </AppLayout>
    )
  }

  if (error || !ticket) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <p className="text-red-700">{error || 'Ticket not found'}</p>
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" /> Go Back
          </Button>
        </div>
      </AppLayout>
    )
  }

  const statusOptions = TICKET_STATUSES.map(s => ({ value: s, label: s }))
  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...staffList.map(s => ({ value: s.id, label: s.name })),
  ]

  return (
    <AppLayout>
      {/* Back nav */}
      <div className="mb-6">
        <Link
          href="/tickets"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-navy-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Tickets
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 animate-fade-in">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ticket Header */}
          <Card>
            <CardBody className="p-6">
              <div className="flex flex-wrap items-start gap-3 mb-4">
                <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority} Priority</Badge>
                <span className="text-sm text-slate-400 font-mono">
                  #{ticket.id.slice(0, 8).toUpperCase()}
                </span>
              </div>

              <h1 className="text-2xl text-navy-950 font-normal mb-4">{ticket.title}</h1>

              <div className="prose prose-sm max-w-none">
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {ticket.description}
                </p>
              </div>
            </CardBody>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-navy-600" />
                <h3 className="text-base font-semibold text-navy-900">
                  Activity & Notes
                  {ticket.comments.length > 0 && (
                    <span className="ml-2 text-xs text-slate-400 font-normal">
                      ({ticket.comments.length})
                    </span>
                  )}
                </h3>
              </div>
            </CardHeader>
            <CardBody>
              {ticket.comments.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">
                  No notes yet. Add a note below.
                </p>
              ) : (
                <div className="space-y-4 mb-6">
                  {ticket.comments.map((c) => (
                    <div key={c.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-navy-700 text-xs font-bold">
                          {c.user?.name?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                      </div>
                      <div className="flex-1 bg-slate-50 rounded-lg p-3 border border-slate-100">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-navy-800">{c.user?.name}</span>
                          <span className="text-xs text-slate-400">{formatRelativeTime(c.created_at)}</span>
                        </div>
                        <p className="text-sm text-slate-600 whitespace-pre-wrap">{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add note */}
              <div className="border-t border-slate-100 pt-4">
                <Textarea
                  label="Add a Note"
                  placeholder="Type a note or update..."
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  rows={3}
                />
                <div className="mt-3 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddComment}
                    loading={updating}
                    disabled={!comment.trim()}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Add Note
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Details */}
          <Card>
            <CardHeader>
              <h3 className="text-base font-semibold text-navy-900">Details</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="flex items-start gap-3">
                <Tag className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Service Category</p>
                  <p className="text-sm font-medium text-navy-800 flex items-center gap-1.5">
                    {getCategoryIcon(ticket.service_category)} {ticket.service_category}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserIcon className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Reported By</p>
                  <p className="text-sm font-medium text-navy-800">
                    {ticket.creator?.name || 'Unknown'}
                  </p>
                  <p className="text-xs text-slate-400">{ticket.creator?.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserIcon className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Assigned To</p>
                  <p className="text-sm font-medium text-navy-800">
                    {ticket.assignee?.name || 'Unassigned'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Created</p>
                  <p className="text-sm text-navy-800">{formatDateTime(ticket.created_at)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Last Updated</p>
                  <p className="text-sm text-navy-800">{formatRelativeTime(ticket.updated_at)}</p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Manage (IT Staff & Admin only) */}
          {canManage && (
            <Card>
              <CardHeader>
                <h3 className="text-base font-semibold text-navy-900">Manage Ticket</h3>
              </CardHeader>
              <CardBody className="space-y-4">
                {successMsg && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-700 text-xs">{successMsg}</p>
                  </div>
                )}

                <Select
                  label="Status"
                  value={newStatus}
                  onChange={e => setNewStatus(e.target.value as TicketStatus)}
                  options={statusOptions}
                />

                <Select
                  label="Assign To"
                  value={newAssignee}
                  onChange={e => setNewAssignee(e.target.value)}
                  options={assigneeOptions}
                />

                <Button
                  variant="primary"
                  className="w-full"
                  onClick={handleUpdate}
                  loading={updating}
                >
                  <RefreshCw className="w-4 h-4" />
                  Update Ticket
                </Button>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
