import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerClient()
  const { id } = await params

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: userProfile } = await supabase
    .from('users').select('role').eq('id', user.id).single()

  const { data: ticket, error } = await supabase
    .from('tickets')
    .select(`*, creator:users!tickets_created_by_fkey(id, name, email, role), assignee:users!tickets_assigned_to_fkey(id, name, email, role)`)
    .eq('id', id)
    .single()

  if (error || !ticket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })

  if (userProfile?.role === 'court_staff' && ticket.created_by !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data: comments } = await supabase
    .from('comments')
    .select(`*, user:users(id, name, email, role)`)
    .eq('ticket_id', id)
    .order('created_at', { ascending: true })

  return NextResponse.json({ data: { ...ticket, comments: comments || [] } })
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerClient()
  const { id } = await params

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: userProfile } = await supabase
    .from('users').select('role').eq('id', user.id).single()

  if (userProfile?.role === 'court_staff') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() }

  if (body.status) updateData.status = body.status
  if (body.assigned_to !== undefined) updateData.assigned_to = body.assigned_to
  if (body.title) updateData.title = body.title
  if (body.description) updateData.description = body.description
  if (body.service_category) updateData.service_category = body.service_category
  if (body.priority) updateData.priority = body.priority

  const { data, error } = await supabase
    .from('tickets')
    .update(updateData)
    .eq('id', id)
    .select(`*, creator:users!tickets_created_by_fkey(id, name, email, role), assignee:users!tickets_assigned_to_fkey(id, name, email, role)`)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (body.comment?.trim()) {
    await supabase.from('comments').insert({
      ticket_id: id,
      user_id: user.id,
      content: body.comment.trim(),
    })
  }

  return NextResponse.json({ data })
}