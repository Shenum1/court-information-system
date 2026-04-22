'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/layout/PageHeader'
import { Card, CardBody, CardFooter } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import { CreateTicketPayload, ServiceCategory, Priority } from '@/types'
import { SERVICE_CATEGORIES, PRIORITIES, getCategoryIcon } from '@/lib/utils'
import { AlertCircle, CheckCircle, Ticket } from 'lucide-react'

const categoryOptions = SERVICE_CATEGORIES.map(c => ({
  value: c,
  label: `${getCategoryIcon(c)} ${c}`,
}))

const priorityOptions = PRIORITIES.map(p => ({ value: p, label: p }))

export default function CreateTicketPage() {
  const router = useRouter()
  const [form, setForm] = useState<CreateTicketPayload>({
    title: '',
    description: '',
    service_category: '' as ServiceCategory,
    priority: '' as Priority,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof CreateTicketPayload, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState(false)

  const validate = () => {
    const errs: typeof errors = {}
    if (!form.title.trim()) errs.title = 'Title is required'
    else if (form.title.trim().length < 5) errs.title = 'Title must be at least 5 characters'
    if (!form.description.trim()) errs.description = 'Description is required'
    else if (form.description.trim().length < 10) errs.description = 'Description must be at least 10 characters'
    if (!form.service_category) errs.service_category = 'Please select a service category'
    if (!form.priority) errs.priority = 'Please select a priority'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)

      setSuccess(true)
      setTimeout(() => {
        router.push(`/tickets/${json.data.id}`)
      }, 1500)
    } catch (err: any) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const set = (field: keyof CreateTicketPayload) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  if (success) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-24 gap-4 animate-fade-in">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl text-navy-950 font-normal">Ticket Submitted!</h2>
          <p className="text-slate-500 text-sm">Redirecting to your ticket...</p>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <PageHeader
        title="Create New Ticket"
        subtitle="Report an IT issue or service request"
      />

      <div className="max-w-2xl animate-slide-up">
        <Card>
          <form onSubmit={handleSubmit}>
            <CardBody className="space-y-6">
              {submitError && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <p className="text-red-700 text-sm">{submitError}</p>
                </div>
              )}

              <Input
                id="title"
                label="Issue Title"
                placeholder="e.g. Cannot access case management system"
                value={form.title}
                onChange={set('title')}
                error={errors.title}
                required
              />

              <Textarea
                id="description"
                label="Description"
                placeholder="Describe the issue in detail. Include what you were doing, what happened, and any error messages..."
                value={form.description}
                onChange={set('description')}
                error={errors.description}
                rows={5}
                required
                hint="Be as specific as possible to help IT staff resolve your issue quickly."
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  id="category"
                  label="Service Category"
                  value={form.service_category}
                  onChange={set('service_category')}
                  options={categoryOptions}
                  placeholder="Select a category..."
                  error={errors.service_category}
                  required
                />

                <Select
                  id="priority"
                  label="Priority"
                  value={form.priority}
                  onChange={set('priority')}
                  options={priorityOptions}
                  placeholder="Select priority..."
                  error={errors.priority}
                  required
                />
              </div>

              {/* Priority Guide */}
              {form.priority && (
                <div className={`p-3 rounded-lg border text-sm ${
                  form.priority === 'High'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : form.priority === 'Medium'
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-green-50 border-green-200 text-green-700'
                }`}>
                  {form.priority === 'High' && '🔴 High Priority — System down, court operations affected. IT will respond within 1 hour.'}
                  {form.priority === 'Medium' && '🟡 Medium Priority — Significant disruption to work. IT will respond within 4 hours.'}
                  {form.priority === 'Low' && '🟢 Low Priority — Minor issue, workaround available. IT will respond within 1 business day.'}
                </div>
              )}
            </CardBody>

            <CardFooter className="flex items-center justify-between gap-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.back()}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="secondary"
                loading={submitting}
              >
                <Ticket className="w-4 h-4" />
                Submit Ticket
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </AppLayout>
  )
}
