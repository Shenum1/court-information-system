// User Types
export type UserRole = 'admin' | 'it_staff' | 'court_staff'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  created_at: string
}

// Ticket Types
export type ServiceCategory =
  | 'Network & Internet'
  | 'Computer Support'
  | 'Case Management System'
  | 'Printing & Scanning'
  | 'Account & Access'

export type Priority = 'Low' | 'Medium' | 'High'

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed'

export interface Ticket {
  id: string
  title: string
  description: string
  service_category: ServiceCategory
  priority: Priority
  status: TicketStatus
  created_by: string
  assigned_to: string | null
  created_at: string
  updated_at: string
  // Joined fields
  creator?: User
  assignee?: User
}

export interface Comment {
  id: string
  ticket_id: string
  user_id: string
  content: string
  created_at: string
  user?: User
}

// API Types
export interface CreateTicketPayload {
  title: string
  description: string
  service_category: ServiceCategory
  priority: Priority
}

export interface UpdateTicketPayload {
  status?: TicketStatus
  assigned_to?: string | null
  title?: string
  description?: string
  service_category?: ServiceCategory
  priority?: Priority
}

export interface CreateCommentPayload {
  ticket_id: string
  content: string
}

// Dashboard Stats
export interface DashboardStats {
  total: number
  open: number
  in_progress: number
  resolved: number
  closed: number
  by_category: Record<ServiceCategory, number>
  by_priority: Record<Priority, number>
}

// Auth Context
export interface AuthUser {
  id: string
  email: string
  profile: User | null
}
