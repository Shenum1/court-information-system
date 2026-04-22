import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: userProfile } = await supabase
    .from('users').select('role').eq('id', user.id).single()

  let query = supabase.from('tickets').select('status, priority, service_category')
  if (userProfile?.role === 'court_staff') {
    query = query.eq('created_by', user.id)
  }

  const { data: tickets, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const stats = {
    total: tickets?.length || 0,
    open: tickets?.filter(t => t.status === 'Open').length || 0,
    in_progress: tickets?.filter(t => t.status === 'In Progress').length || 0,
    resolved: tickets?.filter(t => t.status === 'Resolved').length || 0,
    closed: tickets?.filter(t => t.status === 'Closed').length || 0,
    by_priority: {
      High: tickets?.filter(t => t.priority === 'High').length || 0,
      Medium: tickets?.filter(t => t.priority === 'Medium').length || 0,
      Low: tickets?.filter(t => t.priority === 'Low').length || 0,
    },
    by_category: {
      'Network & Internet': tickets?.filter(t => t.service_category === 'Network & Internet').length || 0,
      'Computer Support': tickets?.filter(t => t.service_category === 'Computer Support').length || 0,
      'Case Management System': tickets?.filter(t => t.service_category === 'Case Management System').length || 0,
      'Printing & Scanning': tickets?.filter(t => t.service_category === 'Printing & Scanning').length || 0,
      'Account & Access': tickets?.filter(t => t.service_category === 'Account & Access').length || 0,
    },
  }

  return NextResponse.json({ data: stats })
}