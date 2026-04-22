'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/layout/PageHeader'
import StatCard from '@/components/dashboard/StatCard'
import Button from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useAuth } from '@/hooks/useAuth'
import { DashboardStats } from '@/types'
import { getCategoryIcon, getPriorityColor, getRoleLabel } from '@/lib/utils'
import {
  Ticket,
  AlertCircle,
  Clock,
  CheckCircle,
  Archive,
  PlusCircle,
  ArrowRight,
  BarChart3,
} from 'lucide-react'

export default function DashboardPage() {
  const { profile } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/dashboard')
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setStats(json.data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const categories = stats ? Object.entries(stats.by_category) : []
  const maxCategoryCount = categories.reduce((m, [, v]) => Math.max(m, v), 0)

  return (
    <AppLayout>
      <PageHeader
        title={`${greeting()}, ${profile?.name?.split(' ')[0] || 'User'}`}
        subtitle={`${getRoleLabel(profile?.role || '')} · Court of Appeal IT Portal`}
        action={
          <Link href="/create-ticket">
            <Button variant="secondary" size="md">
              <PlusCircle className="w-4 h-4" />
              New Ticket
            </Button>
          </Link>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <LoadingSpinner size="lg" text="Loading dashboard..." />
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      ) : stats ? (
        <div className="space-y-8 animate-fade-in">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Tickets" value={stats.total} icon={Ticket} color="navy" />
            <StatCard label="Open" value={stats.open} icon={AlertCircle} color="blue" />
            <StatCard label="In Progress" value={stats.in_progress} icon={Clock} color="amber" />
            <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle} color="green" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Category Breakdown */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-navy-600" />
                  <h3 className="text-base font-semibold text-navy-900">Tickets by Service</h3>
                </div>
              </CardHeader>
              <CardBody className="space-y-3">
                {categories.map(([category, count]) => (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-700 flex items-center gap-2">
                        <span>{getCategoryIcon(category as any)}</span>
                        <span className="truncate">{category}</span>
                      </span>
                      <span className="text-sm font-semibold text-navy-800 ml-2 flex-shrink-0">{count}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-navy-700 rounded-full transition-all duration-500"
                        style={{ width: maxCategoryCount > 0 ? `${(count / maxCategoryCount) * 100}%` : '0%' }}
                      />
                    </div>
                  </div>
                ))}
                {categories.every(([, v]) => v === 0) && (
                  <p className="text-sm text-slate-400 py-4 text-center">No tickets yet</p>
                )}
              </CardBody>
            </Card>

            {/* Priority Breakdown */}
            <Card>
              <CardHeader>
                <h3 className="text-base font-semibold text-navy-900">Priority Breakdown</h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  {Object.entries(stats.by_priority).map(([priority, count]) => (
                    <div key={priority} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(priority as any)}`}>
                          {priority}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              priority === 'High' ? 'bg-red-500' :
                              priority === 'Medium' ? 'bg-amber-500' : 'bg-green-500'
                            }`}
                            style={{ width: stats.total > 0 ? `${(count / stats.total) * 100}%` : '0%' }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-navy-800 w-6 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Closed tickets</span>
                    <span className="font-semibold text-slate-600">{stats.closed}</span>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <h3 className="text-base font-semibold text-navy-900">Quick Actions</h3>
            </CardHeader>
            <CardBody>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <Link href="/create-ticket" className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-navy-300 hover:bg-navy-50 transition-all group">
                  <div className="flex items-center gap-3">
                    <PlusCircle className="w-5 h-5 text-navy-600" />
                    <span className="text-sm font-medium text-navy-800">Create New Ticket</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-navy-600 transition-colors" />
                </Link>
                <Link href="/tickets" className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-navy-300 hover:bg-navy-50 transition-all group">
                  <div className="flex items-center gap-3">
                    <Ticket className="w-5 h-5 text-navy-600" />
                    <span className="text-sm font-medium text-navy-800">View All Tickets</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-navy-600 transition-colors" />
                </Link>
                <Link href="/tickets?status=Open" className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-all group">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-navy-800">Open Tickets ({stats.open})</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </Link>
              </div>
            </CardBody>
          </Card>
        </div>
      ) : null}
    </AppLayout>
  )
}
