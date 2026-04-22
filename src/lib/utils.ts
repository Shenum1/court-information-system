import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { Priority, ServiceCategory, TicketStatus } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string) {
  return format(new Date(date), 'MMM d, yyyy')
}

export function formatDateTime(date: string) {
  return format(new Date(date), 'MMM d, yyyy h:mm a')
}

export function formatRelativeTime(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Network & Internet',
  'Computer Support',
  'Case Management System',
  'Printing & Scanning',
  'Account & Access',
]

export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High']

export const TICKET_STATUSES: TicketStatus[] = ['Open', 'In Progress', 'Resolved', 'Closed']

export function getPriorityColor(priority: Priority): string {
  switch (priority) {
    case 'High': return 'bg-red-100 text-red-700 border border-red-200'
    case 'Medium': return 'bg-amber-100 text-amber-700 border border-amber-200'
    case 'Low': return 'bg-green-100 text-green-700 border border-green-200'
    default: return 'bg-gray-100 text-gray-700 border border-gray-200'
  }
}

export function getStatusColor(status: TicketStatus): string {
  switch (status) {
    case 'Open': return 'bg-blue-100 text-blue-700 border border-blue-200'
    case 'In Progress': return 'bg-amber-100 text-amber-700 border border-amber-200'
    case 'Resolved': return 'bg-green-100 text-green-700 border border-green-200'
    case 'Closed': return 'bg-gray-100 text-gray-600 border border-gray-200'
    default: return 'bg-gray-100 text-gray-700 border border-gray-200'
  }
}

export function getCategoryIcon(category: ServiceCategory): string {
  switch (category) {
    case 'Network & Internet': return '🌐'
    case 'Computer Support': return '💻'
    case 'Case Management System': return '⚖️'
    case 'Printing & Scanning': return '🖨️'
    case 'Account & Access': return '🔐'
    default: return '🔧'
  }
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case 'admin': return 'Administrator'
    case 'it_staff': return 'IT Staff'
    case 'court_staff': return 'Court Staff'
    default: return role
  }
}
